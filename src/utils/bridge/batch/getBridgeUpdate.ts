import type {Nullable} from 'infrastructure/common';

import {RequestResultPairDto} from '__types/obs/requests';
import {BridgeUpdateStateDto} from '__types/update/bridgeUpdate';
import {FIRST_BRIDGE_VERSION} from '__utils/consts';

import {parseUpdateStatus} from '../parseUpdateStatus';

import {getBridgeData} from './getBridgeData';

export const getBridgeUpdate = (pairs: RequestResultPairDto[], sceneCollection: Nullable<string>): Nullable<BridgeUpdateStateDto> => {
    const bridgeData = getBridgeData(pairs, sceneCollection);

    if (!bridgeData) {
        return null;
    }

    return {
        isAvailable: bridgeData.update?.available === true,
        bridgeVersion: bridgeData.bridgeVersion ?? FIRST_BRIDGE_VERSION,
        status: parseUpdateStatus(bridgeData.update?.status ?? null),
        rolledBackVersion: bridgeData.update?.rolledBackVersion ?? null,
        stubVersion: bridgeData.update?.stubVersion ?? null,
    };
};
