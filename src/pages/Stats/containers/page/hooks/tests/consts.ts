import {BaseStore} from '__reducers';
import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';

import type {ConnectionAlertViewDto} from '../../types';

export const NOW = 1_800_000_000_000;

export const STATE = {
    connection: {
        status: ConnectionStatusEnum.Closed,
        reconnectAt: NOW + 2400,
    },
    settings: {
        port: 4455,
    },
} as unknown as BaseStore;

export const CONNECTING_ALERT: ConnectionAlertViewDto = {
    isClosed: false,
    title: 'connection.connecting',
    description: null,
};

export const RETRYING_STATE: BaseStore = {
    ...STATE,
    connection: {
        ...STATE.connection,
        reconnectAt: NOW - 500,
    },
};

export const CONNECTING_STATE: BaseStore = {
    ...STATE,
    connection: {
        ...STATE.connection,
        status: ConnectionStatusEnum.Connecting,
        reconnectAt: null,
    },
};
