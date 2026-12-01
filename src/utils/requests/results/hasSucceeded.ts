import {ObsRequestTypeEnum} from '__types/obs/ObsRequestTypeEnum';
import {RequestResultPairDto} from '__types/obs/requests';

import {isRequestOfType} from '../isRequestOfType';

export const hasSucceeded = (pairs: RequestResultPairDto[], requestType: ObsRequestTypeEnum) => {
    const isOfType = isRequestOfType(requestType);

    return pairs.some(({request, result}) => isOfType(request) && result?.requestStatus.result);
};
