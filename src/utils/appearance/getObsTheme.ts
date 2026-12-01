import type {Nullable} from 'infrastructure/common';

import {RequestResultPairDto} from '__types/obs/requests';
import {getBridgeData} from '__utils/bridge/batch/getBridgeData';

import {parseObsTheme} from './parseObsTheme';

export const getObsTheme = (pairs: RequestResultPairDto[], sceneCollection: Nullable<string>) => {
    return parseObsTheme(getBridgeData(pairs, sceneCollection)?.theme);
};
