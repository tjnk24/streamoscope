import isString from 'lodash/isString';

import {BridgeConfiguredTargetDto} from '__types/bridge';

export const getOutputKey = ({id, targetId}: Pick<BridgeConfiguredTargetDto, 'id' | 'targetId'>) => `plugin:${isString(targetId) ? targetId : id}`;
