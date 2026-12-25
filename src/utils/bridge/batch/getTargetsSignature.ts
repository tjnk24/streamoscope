import type {Nullable} from 'infrastructure/common';

import {RequestResultPairDto} from '__types/obs/requests';

import {getBridgeData} from './getBridgeData';

export const getTargetsSignature = (pairs: RequestResultPairDto[]): Nullable<string> => {
    const bridgeData = getBridgeData(pairs);

    if (!bridgeData) {
        return null;
    }

    const {outputs, configuredTargets, mainKeyId} = bridgeData;

    const outputStates = outputs.map(({id, targetId, stats}) => ({
        id,
        targetId,
        isActive: stats?.isActive,
    }));

    return JSON.stringify([outputStates, configuredTargets, mainKeyId]);
};
