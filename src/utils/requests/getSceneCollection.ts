import type {Nullable} from 'infrastructure/common';
import isString from 'lodash/isString';

import {ObsRequestTypeEnum} from '__types/obs/ObsRequestTypeEnum';
import {RequestResultPairDto} from '__types/obs/requests';
import {ObsSceneCollectionListDto} from '__types/obs/responses';

import {findResponseData} from './results/findResponseData';

export const getSceneCollection = (pairs: RequestResultPairDto[]): Nullable<string> => {
    const list = findResponseData<ObsSceneCollectionListDto>(pairs, ObsRequestTypeEnum.GetSceneCollectionList);
    const sceneCollectionName = list?.currentSceneCollectionName;

    return isString(sceneCollectionName) ? sceneCollectionName : null;
};
