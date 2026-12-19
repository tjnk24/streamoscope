import {ObsRequestTypeEnum} from '__types/obs/ObsRequestTypeEnum';
import {RequestResultPairDto} from '__types/obs/requests';
import {ObsOutputListDto} from '__types/obs/responses';
import {findResponseData} from '__utils/requests/results/findResponseData';

import {isStreamOutput} from './isStreamOutput';

export const hasStreamOutput = (pairs: RequestResultPairDto[]) => {
    const outputList = findResponseData<ObsOutputListDto>(pairs, ObsRequestTypeEnum.GetOutputList);

    return Boolean(outputList?.outputs?.some(isStreamOutput));
};
