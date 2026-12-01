import type {Nullable} from 'infrastructure/common';

import {HardwareDto} from '__types/bridge';
import {RequestResultPairDto} from '__types/obs/requests';

import {getBridgeData} from './getBridgeData';

export const getHardware = (pairs: RequestResultPairDto[], sceneCollection: Nullable<string>): HardwareDto => {
    const bridgeData = getBridgeData(pairs, sceneCollection);

    return {
        cpu: bridgeData?.cpu ?? null,
        gpu: bridgeData?.gpu ?? null,
        systemMemory: bridgeData?.systemMemory ?? null,
    };
};
