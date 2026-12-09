import type {Nullable} from 'infrastructure/common';
import some from 'lodash/some';

import {ObsRequestTypeEnum} from '__types/obs/ObsRequestTypeEnum';
import {RequestResultPairDto} from '__types/obs/requests';
import {
    ObsOutputStatusDto,
    ObsStatsDto,
    ObsVideoSettingsDto,
} from '__types/obs/responses';
import {OutputSampleDto, OutputStateDto} from '__types/stats/tracking';
import {
    GeneralViewDto,
    GraphPointDto,
    OutputViewDto,
    StatsViewDto,
} from '__types/stats/views';
import {StreamTargetDto} from '__types/targets';
import {getBridgeOutputSamples} from '__utils/bridge/batch/getBridgeOutputSamples';
import {
    GRAPH_SPAN_SEC,
    MIN_BITRATE_INTERVAL_MS,
    OFF_OUTPUT_VIEW,
} from '__utils/consts';
import {findResponseData} from '__utils/requests/results/findResponseData';
import {findResultData} from '__utils/requests/results/findResultData';

import {AdviceTracker} from '../AdviceTracker';
import {getHealthLevel} from '../getHealthLevel';
import {LagCounter} from '../LagCounter';

import {createOutputState} from './createOutputState';
import {getGeneralAdvices} from './getGeneralAdvices';
import {getOutputAdvices} from './getOutputAdvices';
import {isStatusRequestOf} from './isStatusRequestOf';

const {GetStats, GetVideoSettings} = ObsRequestTypeEnum;

export class StatsTracker {
    private outputs = new Map<string, OutputStateDto>();

    private readonly encoding = new LagCounter();

    private readonly rendering = new LagCounter();

    private readonly generalAdvice = new AdviceTracker();

    private isLive = false;

    private targetFps: Nullable<number> = null;

    private suspendedAt: Nullable<number> = null;

    reset() {
        this.outputs.clear();
        this.resetCounters();
    }

    suspend(now: number) {
        this.suspendedAt ??= now;

        this.outputs.forEach(output => {
            output.previous = null;
            output.isLineBroken = true;
            output.recent.reset();
            output.advice.reset();
        });

        this.encoding.resetRecent();
        this.rendering.resetRecent();
        this.generalAdvice.reset();
    }

    advance(now: number): StatsViewDto {
        const outputs: Record<string, OutputViewDto> = {};

        this.outputs.forEach((output, key) => {
            output.graph = this.trimGraph(output.graph, now);

            output.view = {
                ...output.view,
                kbps: null,
                graph: output.graph,
                advices: [],
            };

            outputs[key] = output.view;
        });

        return {
            outputs,
            general: null,
            now,
        };
    }

    resetGraphs(): StatsViewDto {
        this.outputs.clear();
        this.encoding.resetRecent();
        this.rendering.resetRecent();
        this.generalAdvice.reset();

        return {
            outputs: {},
            general: null,
            now: performance.now(),
        };
    }

    ingest(targets: StreamTargetDto[], pairs: RequestResultPairDto[], now: number): StatsViewDto {
        const outputs: Record<string, OutputViewDto> = {};
        const statuses: Nullable<ObsOutputStatusDto>[] = [];
        const bridgeSamples = getBridgeOutputSamples(pairs);

        this.outputs.forEach((_output, key) => {
            !some(targets, {key}) && this.outputs.delete(key);
        });

        targets.forEach(({key, outputName, outputId}) => {
            const output = this.outputs.get(key) ?? createOutputState();
            this.outputs.set(key, output);

            const sample = outputId === null
                ? this.findStatusSample(pairs, outputName, now)
                : bridgeSamples.get(outputId) ?? null;

            if (sample) {
                statuses.push(sample.status);
                output.view = this.ingestOutput(output, sample, now);
            }

            outputs[key] = output.view;
        });

        statuses.every(status => status !== null) && this.trackLive(statuses, now);

        return {
            outputs,
            general: this.ingestGeneral(pairs, now),
            now,
        };
    }

    private trackLive(statuses: Nullable<ObsOutputStatusDto>[], now: number) {
        const {suspendedAt} = this;
        const liveStatuses = statuses.filter(status => status?.outputActive);
        const isLive = liveStatuses.length > 0;

        const isStartedWhileSuspended = suspendedAt !== null
            && !liveStatuses.some(status => now - (status?.outputDuration ?? 0) <= suspendedAt);

        if (isLive && (!this.isLive || isStartedWhileSuspended)) {
            this.encoding.restart();
            this.rendering.restart();
        }

        this.isLive = isLive;
        this.suspendedAt = null;
    }

    private resetCounters() {
        this.encoding.reset();
        this.rendering.reset();
        this.generalAdvice.reset();
        this.isLive = false;
        this.targetFps = null;
        this.suspendedAt = null;
    }

    private trimGraph(graph: GraphPointDto[], now: number) {
        return graph.filter(({time}) => time >= now - (GRAPH_SPAN_SEC * 1000));
    }

    private resetOutput(output: OutputStateDto) {
        output.previous = null;
        output.graph = [];
        output.isLineBroken = false;
        output.recent.reset();
        output.advice.reset();
    }

    private findStatusSample(pairs: RequestResultPairDto[], outputName: Nullable<string>, now: number): Nullable<OutputSampleDto> {
        const isStatusRequest = isStatusRequestOf(outputName);

        if (!pairs.some(({request}) => isStatusRequest(request))) {
            return null;
        }

        const status = findResultData<ObsOutputStatusDto>(pairs, isStatusRequest);

        return {
            status,
            time: now,
            clockMs: status?.outputDuration ?? 0,
        };
    }

    private ingestOutput(output: OutputStateDto, {status, time, clockMs}: OutputSampleDto, now: number): OutputViewDto {
        if (!status?.outputActive) {
            this.resetOutput(output);

            return OFF_OUTPUT_VIEW;
        }

        const {outputBytes, outputSkippedFrames, outputTotalFrames} = status;
        const {previous} = output;

        if (previous && time === previous.time) {
            return output.view;
        }

        const clockDeltaMs = previous ? clockMs - previous.clockMs : 0;
        const isRestarted = previous !== null && (outputBytes < previous.bytes || clockDeltaMs < 0);

        const isTooClose = previous !== null
            && !isRestarted
            && !status.outputReconnecting
            && clockDeltaMs < MIN_BITRATE_INTERVAL_MS;

        if (isRestarted) {
            output.graph = [];
        }

        let kbps = isTooClose ? output.view.kbps : null;

        if (previous && !isRestarted && !isTooClose) {
            kbps = status.outputReconnecting ? 0 : ((outputBytes - previous.bytes) * 8) / clockDeltaMs;
        }

        if (!isTooClose) {
            output.previous = {
                time,
                clockMs,
                bytes: outputBytes,
            };
        }

        if (kbps !== null && !isTooClose) {
            const point: GraphPointDto = {
                time: now,
                kbps,
                isLineStart: output.isLineBroken,
            };

            output.graph = [...output.graph, point];
            output.isLineBroken = false;
        }

        output.graph = this.trimGraph(output.graph, now);

        const recent = output.recent.add(now, outputSkippedFrames, outputTotalFrames);
        const level = getHealthLevel(recent.count, recent.total);

        return {
            isActive: true,
            isReconnecting: status.outputReconnecting,
            level,
            kbps,
            timecode: status.outputTimecode,
            durationMs: status.outputDuration,
            dropped: outputSkippedFrames,
            total: outputTotalFrames,
            recentDropped: recent.count,
            recentTotal: recent.total,
            congestion: status.outputCongestion,
            graph: output.graph,
            advices: output.advice.update(now, getOutputAdvices(status.outputReconnecting, level, status.outputCongestion)),
        };
    }

    private ingestGeneral(pairs: RequestResultPairDto[], now: number): GeneralViewDto | null {
        const videoSettings = findResponseData<ObsVideoSettingsDto>(pairs, GetVideoSettings);

        if (videoSettings && videoSettings.fpsDenominator > 0) {
            this.targetFps = videoSettings.fpsNumerator / videoSettings.fpsDenominator;
        }

        const stats = findResponseData<ObsStatsDto>(pairs, GetStats);

        if (!stats) {
            this.encoding.resetRecent();
            this.rendering.resetRecent();

            return null;
        }

        const {outputSkippedFrames, outputTotalFrames, renderSkippedFrames, renderTotalFrames} = stats;
        const encoding = this.encoding.add(now, outputSkippedFrames, outputTotalFrames);
        const rendering = this.rendering.add(now, renderSkippedFrames, renderTotalFrames);

        return {
            fps: stats.activeFps,
            targetFps: this.targetFps,
            frameTime: stats.averageFrameRenderTime,
            memoryInMb: stats.memoryUsage,
            encoding,
            rendering,
            advices: this.generalAdvice.update(now, getGeneralAdvices(encoding, rendering)),
        };
    }
}
