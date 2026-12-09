import {BaseStore} from '__reducers';
import type {HiddenCardDto} from '__types/app/settings';
import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';
import {OutputStatKeyEnum} from '__types/stats/statKeys';
import {HealthLevelEnum, OutputViewDto} from '__types/stats/views';
import {OutputOriginEnum, StreamTargetDto} from '__types/targets';
import {HEALTH_TAGS, OFF_OUTPUT_VIEW} from '__utils/consts';

import type {OutputCardViewDto} from '../../types';

const {Warn, Ok} = HealthLevelEnum;

const {Identified, Closed} = ConnectionStatusEnum;

const {Main, Plugin} = OutputOriginEnum;

const {
    Source,
    Timecode,
    Dropped,
    Recent,
    Congestion,
    Status,
} = OutputStatKeyEnum;

export const MAIN_TARGET: StreamTargetDto = {
    key: 'main',
    origin: Main,
    outputName: null,
    outputId: null,
    keyId: null,
    pluginName: null,
    targetTitle: null,
    platform: {
        title: 'YouTube',
        color: '#ff0000',
        isKnown: true,
        choices: [],
        guess: null,
    },
    notes: [],
};

export const PLUGIN_TARGET: StreamTargetDto = {
    ...MAIN_TARGET,
    key: 'plugin:5be0c1d2',
    origin: Plugin,
    outputName: 'multi-output',
    outputId: '5be0c1d2',
    pluginName: 'multi-rtmp',
    targetTitle: 'Main channel',
};

const LIVE_VIEW: OutputViewDto = {
    ...OFF_OUTPUT_VIEW,
    isActive: true,
    level: Warn,
    kbps: 4000.4,
    timecode: '00:00:11.000',
    dropped: 3,
    total: 660,
    recentDropped: 3,
    recentTotal: 600,
    congestion: 0.2,
};

export const STATE = {
    connection: {
        status: Identified,
    },
    stats: {
        targets: [MAIN_TARGET, PLUGIN_TARGET],
        view: {
            outputs: {
                [MAIN_TARGET.key]: LIVE_VIEW,
            },
            general: null,
            now: 2000,
        },
    },
    settings: {
        hiddenOutputStats: [],
        cardPlatforms: {},
        hiddenCards: [],
    },
} as unknown as BaseStore;

export const MARKUP_TAG_PATTERN = /<[^>]+>/g;

export const RECONNECTING_VIEW: Partial<OutputCardViewDto> = {
    statusKey: 'stats.statuses.reconnecting',
    healthTag: HEALTH_TAGS[Warn],
};

export const HIDDEN_ROWS_VIEW: Partial<OutputCardViewDto> = {
    isStatusShown: false,
    isBitrateShown: true,
};

const HIDDEN_PLUGIN_CARD: HiddenCardDto = {
    key: PLUGIN_TARGET.key,
    title: 'YouTube',
    targetTitle: 'Main channel',
    origin: PLUGIN_TARGET.origin,
};

export const LIVE_CARD_VIEW: Partial<OutputCardViewDto> = {
    isActive: true,
    isWaitingForStream: false,
    bitrate: 4000,
    isBitrateLoading: false,
    statusKey: 'stats.statuses.warn',
    healthTag: HEALTH_TAGS[Warn],
};

export const LIVE_VALUES: Partial<Record<OutputStatKeyEnum, string>> = {
    [Source]: 'stats.mainTag',
    [Timecode]: '00:00:11',
    [Dropped]: '3 (0.5%)',
    [Recent]: '3 (0.5%)',
    [Congestion]: 'congestion 0.2',
};

export const WAITING_PLUGIN_VIEW: Partial<OutputCardViewDto> = {
    isActive: false,
    isWaitingForStream: true,
    bitrate: '—',
    statusKey: 'stats.statuses.off',
    targetTitle: 'Main channel',
};

export const REMEMBERED_HIDDEN_CARD: HiddenCardDto = {
    key: PLUGIN_TARGET.key,
    title: 'YouTube',
    targetTitle: 'Main channel',
    origin: PLUGIN_TARGET.origin,
};

export const CLOSED_STATE: BaseStore = {
    ...STATE,
    connection: {
        ...STATE.connection,
        status: Closed,
    },
};

export const CLOSED_CARD_VIEW: Partial<OutputCardViewDto> = {
    isActive: false,
    isWaitingForStream: false,
    isStatusShown: false,
    bitrate: '—',
    isBitrateLoading: false,
};

export const CLOSED_VALUES: Partial<Record<OutputStatKeyEnum, string>> = {
    [Source]: 'stats.mainTag',
    [Timecode]: '—',
    [Dropped]: '—',
    [Recent]: '—',
    [Congestion]: '—',
};

export const NO_RECENT_DROPS_STATE: BaseStore = {
    ...STATE,
    stats: {
        ...STATE.stats,
        view: {
            ...STATE.stats.view,
            outputs: {
                [MAIN_TARGET.key]: {
                    ...LIVE_VIEW,
                    level: Ok,
                    recentDropped: 0,
                },
            },
        },
    },
};

export const HEAVY_DROPS_STATE: BaseStore = {
    ...STATE,
    stats: {
        ...STATE.stats,
        view: {
            ...STATE.stats.view,
            outputs: {
                [MAIN_TARGET.key]: {
                    ...LIVE_VIEW,
                    durationMs: 300_000,
                    dropped: 7,
                },
            },
        },
    },
};

export const EARLY_HEAVY_DROPS_STATE: BaseStore = {
    ...STATE,
    stats: {
        ...STATE.stats,
        view: {
            ...STATE.stats.view,
            outputs: {
                [MAIN_TARGET.key]: {
                    ...LIVE_VIEW,
                    durationMs: 299_000,
                    dropped: 7,
                },
            },
        },
    },
};

export const FIRST_SAMPLE_STATE: BaseStore = {
    ...STATE,
    stats: {
        ...STATE.stats,
        view: {
            ...STATE.stats.view,
            outputs: {
                [MAIN_TARGET.key]: {
                    ...LIVE_VIEW,
                    kbps: null,
                },
            },
        },
    },
};

export const RECONNECTING_STATE: BaseStore = {
    ...STATE,
    stats: {
        ...STATE.stats,
        view: {
            ...STATE.stats.view,
            outputs: {
                [MAIN_TARGET.key]: {
                    ...LIVE_VIEW,
                    level: Ok,
                    isReconnecting: true,
                },
            },
        },
    },
};

export const HIDDEN_ROWS_STATE: BaseStore = {
    ...STATE,
    settings: {
        ...STATE.settings,
        hiddenOutputStats: [Dropped, Status],
    },
};

export const HIDDEN_CARD_STATE: BaseStore = {
    ...STATE,
    settings: {
        ...STATE.settings,
        hiddenCards: [HIDDEN_PLUGIN_CARD],
    },
};
