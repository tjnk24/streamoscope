import type {Nullable} from 'infrastructure/common';

import {ObsRequestTypeEnum} from '__types/obs/ObsRequestTypeEnum';
import {ObsRequestResultDto, RequestResultPairDto} from '__types/obs/requests';
import {ObsProfileParameterDto, ObsStatsDto} from '__types/obs/responses';
import {
    BRIDGE_MISSING_MS,
    BRIDGE_STALE_MS,
    EMPTY_BRIDGE_PARAMETER,
    POLL_INTERVAL_MS,
} from '__utils/consts';
import {isRequestOfType} from '__utils/requests/isRequestOfType';
import {findResponseData} from '__utils/requests/results/findResponseData';

import {parseBridgeData} from './parseBridgeData';

const {GetProfileParameter, GetStats} = ObsRequestTypeEnum;

export class BridgeWatch {
    private parameterValue: Nullable<string> = null;

    private changedAt: Nullable<number> = null;

    private publishedAt: Nullable<number> = null;

    private checkedAt: Nullable<number> = null;

    private renderTotalFrames: Nullable<number> = null;

    private missingMs = 0;

    reset() {
        this.parameterValue = null;
        this.changedAt = null;
        this.publishedAt = null;
        this.checkedAt = null;
        this.renderTotalFrames = null;
        this.missingMs = 0;
    }

    resetMissing() {
        this.missingMs = 0;
    }

    dropStaleData(pairs: RequestResultPairDto[], now: number) {
        const parameter = findResponseData<ObsProfileParameterDto>(pairs, GetProfileParameter);

        if (parameter === null) {
            return pairs;
        }

        this.trackChange(parameter, now);

        if (this.publishedAt !== null && now - this.publishedAt <= BRIDGE_STALE_MS) {
            return pairs;
        }

        const isParameterRequest = isRequestOfType(GetProfileParameter);

        return pairs.map((pair): RequestResultPairDto => {
            const {request, result} = pair;

            if (!result || !isParameterRequest(request)) {
                return pair;
            }

            const emptyResult: ObsRequestResultDto = {...result, responseData: EMPTY_BRIDGE_PARAMETER};

            return {request, result: emptyResult};
        });
    }

    checkMissing(pairs: RequestResultPairDto[], isBridgeFound: boolean, now: number) {
        const renderTotalFrames = findResponseData<ObsStatsDto>(pairs, GetStats)?.renderTotalFrames ?? null;
        const isPictureMoving = renderTotalFrames === null || renderTotalFrames !== this.renderTotalFrames;
        const elapsedMs = Math.min(now - (this.checkedAt ?? now), POLL_INTERVAL_MS);

        this.checkedAt = now;
        this.renderTotalFrames = renderTotalFrames;

        if (isBridgeFound) {
            this.missingMs = 0;
        } else if (isPictureMoving) {
            this.missingMs += elapsedMs;
        }

        return this.missingMs >= BRIDGE_MISSING_MS;
    }

    private trackChange(parameter: ObsProfileParameterDto, now: number) {
        const {parameterValue} = parameter;

        if (parameterValue === this.parameterValue) {
            return;
        }

        const isPublishing = this.changedAt !== null && now - this.changedAt <= BRIDGE_STALE_MS;

        if (isPublishing) {
            this.publishedAt = now;
        } else {
            const updatedAt = (parseBridgeData(parameter)?.updated ?? 0) * 1000;

            this.publishedAt = now - Math.abs(Date.now() - updatedAt);
        }

        this.changedAt = now;
        this.parameterValue = parameterValue;
    }
}
