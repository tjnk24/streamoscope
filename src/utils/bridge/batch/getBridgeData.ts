import type {Nullable} from 'infrastructure/common';

import {ObsRequestTypeEnum} from '__types/obs/ObsRequestTypeEnum';
import {RequestResultPairDto} from '__types/obs/requests';
import {ObsProfileParameterDto} from '__types/obs/responses';
import {findResponseData} from '__utils/requests/results/findResponseData';

import {parseBridgeData} from '../parseBridgeData';

export const getBridgeData = (pairs: RequestResultPairDto[], sceneCollection: Nullable<string> = null) => {
    const parameter = findResponseData<ObsProfileParameterDto>(pairs, ObsRequestTypeEnum.GetProfileParameter);

    return parseBridgeData(parameter, sceneCollection);
};
