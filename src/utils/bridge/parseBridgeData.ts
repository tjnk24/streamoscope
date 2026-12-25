import type {Nullable} from 'infrastructure/common';
import isNumber from 'lodash/isNumber';
import isString from 'lodash/isString';

import {BridgeDataDto} from '__types/bridge';
import {ObsProfileParameterDto} from '__types/obs/responses';

export const parseBridgeData = (parameter: Nullable<ObsProfileParameterDto>, sceneCollection: Nullable<string> = null): Nullable<BridgeDataDto> => {
    try {
        const data = JSON.parse(parameter?.parameterValue ?? '') as Nullable<BridgeDataDto>;

        if (data === null || !isNumber(data.updated) || !Array.isArray(data.outputs)) {
            return null;
        }

        const isOtherCollection = sceneCollection !== null && isString(data.sceneCollection) && data.sceneCollection !== sceneCollection;

        return isOtherCollection ? null : data;
    } catch {
        return null;
    }
};
