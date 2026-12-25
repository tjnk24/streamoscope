import {useSelector} from 'react-redux';

import {connectionSelector} from '__selectors/connectionSelectors';
import {updateSelector} from '__selectors/updateSelectors';
import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';

import {BridgeNoticeViewDto} from '../types';
import {getBridgeScriptPath} from '../utils/getBridgeScriptPath';

export const useBridgeNoticeView = (): BridgeNoticeViewDto => {
    const {status, sceneCollection} = useSelector(connectionSelector);
    const {isBridgeMissing} = useSelector(updateSelector);

    const isShown = status === ConnectionStatusEnum.Identified && isBridgeMissing && sceneCollection !== null;

    return {
        isShown,
        sceneCollection,
        scriptPath: getBridgeScriptPath(window.location.href),
    };
};
