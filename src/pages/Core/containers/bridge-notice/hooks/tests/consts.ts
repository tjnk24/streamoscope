import {BaseStore} from '__reducers';
import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';

import type {BridgeNoticeViewDto} from '../../types';

const DOCK_HREF = 'file:///C:/Users/Streamer/AppData/Local/Programs/streamoscope/dock/index.html';

const SCRIPT_PATH = 'C:\\Users\\Streamer\\AppData\\Local\\Programs\\streamoscope\\streamoscope-bridge.lua';

const SCENE_COLLECTION = 'Main scenes';

export const STATE = {
    connection: {
        status: ConnectionStatusEnum.Identified,
        sceneCollection: SCENE_COLLECTION,
    },
    update: {
        bridgeMissingChecks: 2,
    },
} as unknown as BaseStore;

export const DOCK_WINDOW = {
    location: {
        href: DOCK_HREF,
    },
};

export const SCRIPT_NOTICE_VIEW: BridgeNoticeViewDto = {
    isShown: true,
    sceneCollection: SCENE_COLLECTION,
    scriptPath: SCRIPT_PATH,
};

export const ONE_MISSING_CHECK_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridgeMissingChecks: 1,
    },
};

export const WORKING_BRIDGE_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridgeMissingChecks: 0,
    },
};

export const CLOSED_STATE: BaseStore = {
    ...STATE,
    connection: {
        ...STATE.connection,
        status: ConnectionStatusEnum.Closed,
    },
};
