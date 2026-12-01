import {BaseStore} from '__reducers';
import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';

export const STATE = {
    connection: {
        status: ConnectionStatusEnum.Identified,
        isSwitchingCollection: false,
    },
    update: {
        bridge: {
            bridgeVersion: 2,
            updated: 0,
            outputs: [],
        },
        bridgeMissingChecks: 0,
    },
    stats: {
        targets: [{key: 'main'}],
    },
} as unknown as BaseStore;

export const CONNECTING_STATE: BaseStore = {
    ...STATE,
    connection: {
        ...STATE.connection,
        status: ConnectionStatusEnum.Connecting,
    },
};

export const SWITCHING_COLLECTION_STATE: BaseStore = {
    ...STATE,
    connection: {
        ...STATE.connection,
        isSwitchingCollection: true,
    },
    stats: {
        ...STATE.stats,
        targets: [],
    },
    update: {
        ...STATE.update,
        bridge: null,
    },
};

export const NO_DATA_STATE: BaseStore = {
    ...STATE,
    stats: {
        ...STATE.stats,
        targets: [],
    },
    update: {
        ...STATE.update,
        bridge: null,
    },
};

export const ONE_MISSING_CHECK_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridge: null,
        bridgeMissingChecks: 1,
    },
};

export const TWO_MISSING_CHECKS_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridge: null,
        bridgeMissingChecks: 2,
    },
};
