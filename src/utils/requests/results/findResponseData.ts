import {ObsRequestTypeEnum} from '__types/obs/ObsRequestTypeEnum';
import {RequestResultPairDto} from '__types/obs/requests';

import {isRequestOfType} from '../isRequestOfType';

import {findResultData} from './findResultData';

export const findResponseData = <ResponseData>(pairs: RequestResultPairDto[], requestType: ObsRequestTypeEnum) => {
    return findResultData<ResponseData>(pairs, isRequestOfType(requestType));
};
