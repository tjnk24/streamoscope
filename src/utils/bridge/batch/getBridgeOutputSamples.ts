import isNumber from 'lodash/isNumber';

import {RequestResultPairDto} from '__types/obs/requests';
import {ObsOutputStatusDto} from '__types/obs/responses';
import {OutputSampleDto} from '__types/stats/tracking';
import {formatOutputTimecode} from '__utils/stats/formatOutputTimecode';

import {getMeasuredOutputs} from '../getMeasuredOutputs';
import {getOutputKey} from '../getOutputKey';

import {getBridgeData} from './getBridgeData';

export const getBridgeOutputSamples = (pairs: RequestResultPairDto[]) => {
    const samples = new Map<string, OutputSampleDto>();
    const bridgeData = getBridgeData(pairs);
    const sampledAtMs = bridgeData?.sampledAtMs;

    if (!isNumber(sampledAtMs)) {
        return samples;
    }

    getMeasuredOutputs(bridgeData).forEach(output => {
        const {stats} = output;

        const status: ObsOutputStatusDto = {
            outputActive: stats.isActive,
            outputReconnecting: stats.isReconnecting,
            outputTimecode: formatOutputTimecode(stats.durationMs / 1000),
            outputDuration: stats.durationMs,
            outputCongestion: stats.congestion,
            outputBytes: stats.totalBytes,
            outputSkippedFrames: stats.droppedFrames,
            outputTotalFrames: stats.totalFrames,
        };

        const sample: OutputSampleDto = {
            status,
            time: sampledAtMs,
            clockMs: sampledAtMs,
        };

        samples.set(getOutputKey(output), sample);
    });

    return samples;
};
