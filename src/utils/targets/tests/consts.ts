import {
    CardPlatformDto,
    HiddenCardDto,
    SettingsDto,
} from '__types/app/settings';
import {
    BridgeConfiguredTargetDto,
    BridgeDataDto,
    BridgeOutputDto,
    BridgeOutputStatsDto,
} from '__types/bridge';
import {
    ObsRequestDto,
    ObsRequestStatusDto,
    RequestResultPairDto,
} from '__types/obs/requests';
import {ObsOutputListItemDto} from '__types/obs/responses';
import {
    OutputOriginEnum,
    PlatformSourceEnum,
    StreamTargetDto,
} from '__types/targets';
import type {
    NoteDto,
    PlatformDto,
    ResolvedPlatformDto,
} from '__types/targets';
import {DEFAULT_SETTINGS} from '__utils/consts';

const {TargetTitle, User} = PlatformSourceEnum;

const SUCCESS_STATUS: ObsRequestStatusDto = {
    result: true,
    code: 100,
};

const OUTPUT_LIST_REQUEST: ObsRequestDto = {requestType: 'GetOutputList'};

const RECORDING_OUTPUT: ObsOutputListItemDto = {
    outputName: 'adv_file_output',
    outputKind: 'ffmpeg_muxer',
    outputActive: false,
    outputFlags: {
        OBS_OUTPUT_AUDIO: true,
        OBS_OUTPUT_VIDEO: true,
        OBS_OUTPUT_ENCODED: true,
        OBS_OUTPUT_MULTI_TRACK: true,
        OBS_OUTPUT_SERVICE: false,
    },
};

const VIRTUAL_CAMERA_OUTPUT: ObsOutputListItemDto = {
    outputName: 'virtualcam_output',
    outputKind: 'virtualcam_output',
    outputActive: false,
    outputFlags: {
        OBS_OUTPUT_AUDIO: false,
        OBS_OUTPUT_VIDEO: true,
        OBS_OUTPUT_ENCODED: false,
        OBS_OUTPUT_MULTI_TRACK: false,
        OBS_OUTPUT_SERVICE: false,
    },
};

const MAIN_STREAM_OUTPUT: ObsOutputListItemDto = {
    outputName: 'adv_stream',
    outputKind: 'rtmp_output',
    outputActive: false,
    outputFlags: {
        OBS_OUTPUT_AUDIO: true,
        OBS_OUTPUT_VIDEO: true,
        OBS_OUTPUT_ENCODED: true,
        OBS_OUTPUT_MULTI_TRACK: true,
        OBS_OUTPUT_SERVICE: true,
    },
};

const PLUGIN_STREAM_OUTPUT: ObsOutputListItemDto = {
    ...MAIN_STREAM_OUTPUT,
    outputName: 'multi-output',
    outputActive: true,
};

export const STATS_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetStats'},
    result: {
        requestType: 'GetStats',
        requestStatus: SUCCESS_STATUS,
        responseData: {},
    },
};

export const FAILED_OUTPUT_LIST_PAIR: RequestResultPairDto = {
    request: OUTPUT_LIST_REQUEST,
    result: {
        requestType: 'GetOutputList',
        requestStatus: {
            result: false,
            code: 204,
        },
    },
};

export const OFFLINE_OUTPUTS_PAIR: RequestResultPairDto = {
    request: OUTPUT_LIST_REQUEST,
    result: {
        requestType: 'GetOutputList',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            outputs: [
                RECORDING_OUTPUT,
                VIRTUAL_CAMERA_OUTPUT,
            ],
        },
    },
};

export const MAIN_STREAM_PAIR: RequestResultPairDto = {
    request: OUTPUT_LIST_REQUEST,
    result: {
        requestType: 'GetOutputList',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            outputs: [RECORDING_OUTPUT, MAIN_STREAM_OUTPUT],
        },
    },
};

const KICK_STREAM_OUTPUT: ObsOutputListItemDto = {
    ...PLUGIN_STREAM_OUTPUT,
    outputName: 'kick-output',
};

const STARTED_PLUGINS_PAIR: RequestResultPairDto = {
    request: OUTPUT_LIST_REQUEST,
    result: {
        requestType: 'GetOutputList',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            outputs: [
                MAIN_STREAM_OUTPUT,
                PLUGIN_STREAM_OUTPUT,
                KICK_STREAM_OUTPUT,
            ],
        },
    },
};

export const PLUGIN_STREAM_PAIR: RequestResultPairDto = {
    request: OUTPUT_LIST_REQUEST,
    result: {
        requestType: 'GetOutputList',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            outputs: [
                VIRTUAL_CAMERA_OUTPUT,
                PLUGIN_STREAM_OUTPUT,
            ],
        },
    },
};

const SETTINGS_DIALOG_OUTPUT: ObsOutputListItemDto = {
    ...MAIN_STREAM_OUTPUT,
    outputName: 'tmp_output_123456789',
};

export const SETTINGS_DIALOG_PAIR: RequestResultPairDto = {
    request: OUTPUT_LIST_REQUEST,
    result: {
        requestType: 'GetOutputList',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            outputs: [
                VIRTUAL_CAMERA_OUTPUT,
                SETTINGS_DIALOG_OUTPUT,
            ],
        },
    },
};

const BRIDGE_UPDATED_AT = 1800000000;

const OUTPUT_STATS: BridgeOutputStatsDto = {
    isActive: true,
    totalBytes: 1250000,
    totalFrames: 600,
    droppedFrames: 0,
    durationMs: 10000,
    congestion: 0,
    isReconnecting: false,
};

const TWITCH_OUTPUT: BridgeOutputDto = {
    name: 'multi-output',
    server: 'rtmp://live.twitch.tv',
    id: 'b7c20e11',
    stats: OUTPUT_STATS,
};

const SECOND_TWITCH_OUTPUT: BridgeOutputDto = {
    ...TWITCH_OUTPUT,
    id: '0f6d93aa',
};

const GOODGAME_OUTPUT: BridgeOutputDto = {
    ...TWITCH_OUTPUT,
    server: 'rtmp://msk.goodgame.ru:1940',
    id: 'a3f91c07',
};

const BRIDGE_DATA: BridgeDataDto = {
    bridgeVersion: 7,
    updated: BRIDGE_UPDATED_AT,
    sampledAtMs: 5000,
    outputs: [
        TWITCH_OUTPUT,
        GOODGAME_OUTPUT,
        SECOND_TWITCH_OUTPUT,
    ],
};

const KICK_OUTPUT: BridgeOutputDto = {
    name: 'kick-output',
    server: 'rtmps://fa723fc1b171.global-contribute.live-video.net:443',
    id: 'e27b6a90',
    stats: OUTPUT_STATS,
};

const CONFIGURED_TARGETS: BridgeConfiguredTargetDto[] = [
    {
        id: 'b7c20e11',
        name: 'multi-output',
        server: 'rtmp://live.twitch.tv',
        title: ' Main channel ',
    },
    {
        id: 'a3f91c07',
        name: 'multi-output',
        server: 'rtmp://msk.goodgame.ru:1940',
    },
];

const CONFIGURED_BRIDGE_DATA: BridgeDataDto = {
    bridgeVersion: 8,
    updated: BRIDGE_UPDATED_AT,
    sampledAtMs: 5000,
    outputs: [],
    configuredTargets: CONFIGURED_TARGETS,
};

const MAIN_KEY_ID = 'c4d8e2f1';

const MAIN_KEY_CONFIGURED_TARGETS: BridgeConfiguredTargetDto[] = [
    {
        ...CONFIGURED_TARGETS[0],
        keyId: MAIN_KEY_ID,
    },
    {
        ...CONFIGURED_TARGETS[1],
        keyId: '6e1f0b92',
    },
];

const MAIN_KEY_CONFIGURED_BRIDGE_DATA: BridgeDataDto = {
    ...CONFIGURED_BRIDGE_DATA,
    bridgeVersion: 9,
    configuredTargets: MAIN_KEY_CONFIGURED_TARGETS,
    mainKeyId: MAIN_KEY_ID,
};

const MAIN_KEY_TWITCH_OUTPUT: BridgeOutputDto = {
    ...TWITCH_OUTPUT,
    keyId: MAIN_KEY_ID,
};

const MAIN_KEY_STARTED_BRIDGE_DATA: BridgeDataDto = {
    ...MAIN_KEY_CONFIGURED_BRIDGE_DATA,
    outputs: [MAIN_KEY_TWITCH_OUTPUT],
};

const WITHOUT_MAIN_KEY_BRIDGE_DATA: BridgeDataDto = {
    ...MAIN_KEY_CONFIGURED_BRIDGE_DATA,
    mainKeyId: undefined,
};

const STARTED_BRIDGE_DATA: BridgeDataDto = {
    ...CONFIGURED_BRIDGE_DATA,
    outputs: [TWITCH_OUTPUT, KICK_OUTPUT],
};

const SHORT_CONFIGURED_BRIDGE_DATA: BridgeDataDto = {
    ...CONFIGURED_BRIDGE_DATA,
    outputs: [TWITCH_OUTPUT],
};

const OLD_BRIDGE_DATA: BridgeDataDto = {
    bridgeVersion: 6,
    updated: BRIDGE_UPDATED_AT,
    outputs: [
        {
            name: 'multi-output',
            server: 'rtmp://live.twitch.tv',
        },
    ],
};

const SHORT_BRIDGE_DATA: BridgeDataDto = {
    ...BRIDGE_DATA,
    outputs: [TWITCH_OUTPUT, GOODGAME_OUTPUT],
};

export const SERVICE_PAIR: RequestResultPairDto = {
    request: {
        requestType: 'GetStreamServiceSettings',
    },
    result: {
        requestType: 'GetStreamServiceSettings',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            streamServiceType: 'rtmp_common',
            streamServiceSettings: {
                service: 'VK Video Live',
                server: 'rtmp://rtmp.vkvideo.ru',
            },
        },
    },
};

const THREE_PLUGIN_OUTPUTS_PAIR: RequestResultPairDto = {
    request: OUTPUT_LIST_REQUEST,
    result: {
        requestType: 'GetOutputList',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            outputs: [
                MAIN_STREAM_OUTPUT,
                PLUGIN_STREAM_OUTPUT,
                PLUGIN_STREAM_OUTPUT,
                PLUGIN_STREAM_OUTPUT,
            ],
        },
    },
};

const MEASURED_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(BRIDGE_DATA),
        },
    },
};

const OLD_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(OLD_BRIDGE_DATA),
        },
    },
};

const SHORT_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(SHORT_BRIDGE_DATA),
        },
    },
};

const CONFIGURED_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(CONFIGURED_BRIDGE_DATA),
        },
    },
};

const STARTED_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(STARTED_BRIDGE_DATA),
        },
    },
};

export const MAIN_KEY_CONFIGURED_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(MAIN_KEY_CONFIGURED_BRIDGE_DATA),
        },
    },
};

export const MAIN_KEY_STARTED_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(MAIN_KEY_STARTED_BRIDGE_DATA),
        },
    },
};

const WITHOUT_MAIN_KEY_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(WITHOUT_MAIN_KEY_BRIDGE_DATA),
        },
    },
};

const SHORT_CONFIGURED_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(SHORT_CONFIGURED_BRIDGE_DATA),
        },
    },
};

const TWITCH_TARGET_ID = '1204816325';
const GOODGAME_TARGET_ID = '1873350946';

const OWNED_TWITCH_OUTPUT: BridgeOutputDto = {
    ...TWITCH_OUTPUT,
    targetId: TWITCH_TARGET_ID,
};

const OWNED_STOPPED_OUTPUT: BridgeOutputDto = {
    ...OWNED_TWITCH_OUTPUT,
    stats: {...OUTPUT_STATS, isActive: false},
};

const OWNED_TWIN_OUTPUT: BridgeOutputDto = {
    ...TWITCH_OUTPUT,
    targetId: GOODGAME_TARGET_ID,
};

const EDITED_TWITCH_TARGET: BridgeConfiguredTargetDto = {
    id: '8a754522',
    targetId: TWITCH_TARGET_ID,
    name: 'multi-output',
    server: 'rtmp://a.rtmp.youtube.com',
    title: 'Main channel',
};

const WAITING_GOODGAME_TARGET: BridgeConfiguredTargetDto = {
    ...CONFIGURED_TARGETS[1],
    targetId: GOODGAME_TARGET_ID,
    title: 'Night show',
};

const TWIN_TWITCH_TARGET: BridgeConfiguredTargetDto = {
    ...CONFIGURED_TARGETS[0],
    targetId: TWITCH_TARGET_ID,
};

const TWIN_BACKUP_TARGET: BridgeConfiguredTargetDto = {
    ...CONFIGURED_TARGETS[0],
    targetId: GOODGAME_TARGET_ID,
    title: 'Backup',
};

const EDITED_LIVE_BRIDGE_DATA: BridgeDataDto = {
    bridgeVersion: 11,
    updated: BRIDGE_UPDATED_AT,
    sampledAtMs: 5000,
    outputs: [OWNED_TWITCH_OUTPUT],
    configuredTargets: [EDITED_TWITCH_TARGET, WAITING_GOODGAME_TARGET],
};

const EDITED_STOPPED_BRIDGE_DATA: BridgeDataDto = {
    ...EDITED_LIVE_BRIDGE_DATA,
    outputs: [OWNED_STOPPED_OUTPUT],
};

const DISABLED_STOPPED_BRIDGE_DATA: BridgeDataDto = {
    ...EDITED_STOPPED_BRIDGE_DATA,
    configuredTargets: [WAITING_GOODGAME_TARGET],
};

const DISABLED_STOPPING_BRIDGE_DATA: BridgeDataDto = {
    ...EDITED_LIVE_BRIDGE_DATA,
    configuredTargets: [WAITING_GOODGAME_TARGET],
};

const TWINS_BRIDGE_DATA: BridgeDataDto = {
    ...EDITED_LIVE_BRIDGE_DATA,
    outputs: [OWNED_TWITCH_OUTPUT, OWNED_TWIN_OUTPUT],
    configuredTargets: [TWIN_TWITCH_TARGET, TWIN_BACKUP_TARGET],
};

const EDITED_LIVE_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(EDITED_LIVE_BRIDGE_DATA),
        },
    },
};

const EDITED_STOPPED_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(EDITED_STOPPED_BRIDGE_DATA),
        },
    },
};

const DISABLED_STOPPED_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(DISABLED_STOPPED_BRIDGE_DATA),
        },
    },
};

const DISABLED_STOPPING_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(DISABLED_STOPPING_BRIDGE_DATA),
        },
    },
};

const TWINS_BRIDGE_PAIR: RequestResultPairDto = {
    request: {requestType: 'GetProfileParameter'},
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(TWINS_BRIDGE_DATA),
        },
    },
};

export const EDITED_LIVE_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    PLUGIN_STREAM_PAIR,
    EDITED_LIVE_BRIDGE_PAIR,
];

export const EDITED_STOPPED_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    PLUGIN_STREAM_PAIR,
    EDITED_STOPPED_BRIDGE_PAIR,
];

export const DISABLED_STOPPED_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    PLUGIN_STREAM_PAIR,
    DISABLED_STOPPED_BRIDGE_PAIR,
];

export const DISABLED_STOPPING_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    PLUGIN_STREAM_PAIR,
    DISABLED_STOPPING_BRIDGE_PAIR,
];

export const TWINS_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    THREE_PLUGIN_OUTPUTS_PAIR,
    TWINS_BRIDGE_PAIR,
];

const WAITING_GOODGAME_CARD: Partial<StreamTargetDto> = {
    key: `plugin:${GOODGAME_TARGET_ID}`,
    outputId: 'a3f91c07',
    targetTitle: 'Night show',
};

export const EDITED_LIVE_CARDS: Partial<StreamTargetDto>[] = [
    WAITING_GOODGAME_CARD,
    {
        key: `plugin:${TWITCH_TARGET_ID}`,
        outputId: 'b7c20e11',
        targetTitle: 'Main channel',
    },
];

export const EDITED_STOPPED_CARDS: Partial<StreamTargetDto>[] = [
    WAITING_GOODGAME_CARD,
    {
        key: `plugin:${TWITCH_TARGET_ID}`,
        outputId: '8a754522',
        targetTitle: 'Main channel',
    },
];

export const DISABLED_STOPPED_CARDS: Partial<StreamTargetDto>[] = [WAITING_GOODGAME_CARD];

export const DISABLED_STOPPING_CARDS: Partial<StreamTargetDto>[] = [
    WAITING_GOODGAME_CARD,
    {
        key: `plugin:${TWITCH_TARGET_ID}`,
        outputId: 'b7c20e11',
        targetTitle: null,
    },
];

export const TWIN_CARDS: Partial<StreamTargetDto>[] = [
    {
        key: `plugin:${TWITCH_TARGET_ID}`,
        outputId: 'b7c20e11',
        targetTitle: 'Main channel',
    },
    {
        key: `plugin:${GOODGAME_TARGET_ID}`,
        outputId: 'b7c20e11',
        targetTitle: 'Backup',
    },
];

export const SHARED_PLATFORM_CHOICES: string[] = ['VK Видео', 'OK', 'Boosty'];

export const SHARED_TARGET: StreamTargetDto = {
    key: 'plugin:a3f91c07',
    origin: OutputOriginEnum.Plugin,
    outputName: 'multi-output',
    outputId: 'a3f91c07',
    keyId: 'c4d8e2f1',
    pluginName: 'multi-rtmp',
    targetTitle: 'Night show',
    platform: {
        title: 'VK/OK/Boosty',
        color: '#2787f5',
        isKnown: true,
        choices: SHARED_PLATFORM_CHOICES,
        guess: null,
    },
    notes: [],
};

export const BOOSTY_CHOICE: CardPlatformDto = {
    platform: 'Boosty',
    keyId: 'c4d8e2f1',
};

export const SAME_NAME_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    THREE_PLUGIN_OUTPUTS_PAIR,
    MEASURED_BRIDGE_PAIR,
];

export const NO_STATS_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    THREE_PLUGIN_OUTPUTS_PAIR,
    OLD_BRIDGE_PAIR,
];

export const SAME_NAME_NOTE: NoteDto = {
    textKey: 'stats.sameOutputName',
    values: {name: 'multi-output', count: 3},
    type: 'warning',
};

export const SAME_NAME_TARGET: Partial<StreamTargetDto> = {
    key: 'plugin:multi-output',
    outputId: null,
};

export const FEWER_OUTPUTS_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    THREE_PLUGIN_OUTPUTS_PAIR,
    SHORT_BRIDGE_PAIR,
];

export const CONFIGURED_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    OFFLINE_OUTPUTS_PAIR,
    CONFIGURED_BRIDGE_PAIR,
];

export const SETTINGS_DIALOG_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    SETTINGS_DIALOG_PAIR,
    CONFIGURED_BRIDGE_PAIR,
];

export const STARTED_TARGET_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    PLUGIN_STREAM_PAIR,
    SHORT_CONFIGURED_BRIDGE_PAIR,
];

export const STARTED_TARGET_KEYS: string[] = [
    'main',
    'plugin:a3f91c07',
    'plugin:b7c20e11',
];

export const OTHER_PLUGINS_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    STARTED_PLUGINS_PAIR,
    STARTED_BRIDGE_PAIR,
];

export const OTHER_PLUGINS_KEYS: string[] = [
    'main',
    'plugin:e27b6a90',
    'plugin:a3f91c07',
    'plugin:b7c20e11',
];

export const NO_MAIN_KEY_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    OFFLINE_OUTPUTS_PAIR,
    WITHOUT_MAIN_KEY_BRIDGE_PAIR,
];

export const FEWER_OUTPUTS_BY_NAME_PAIRS: RequestResultPairDto[] = [
    SERVICE_PAIR,
    THREE_PLUGIN_OUTPUTS_PAIR,
    SHORT_CONFIGURED_BRIDGE_PAIR,
];

export const SAME_NAME_PLUGINS = [
    {
        key: 'plugin:a3f91c07',
        outputId: 'a3f91c07',
        title: 'GoodGame',
        notes: [],
    },
    {
        key: 'plugin:0f6d93aa',
        outputId: '0f6d93aa',
        title: 'Twitch',
        notes: [],
    },
    {
        key: 'plugin:b7c20e11',
        outputId: 'b7c20e11',
        title: 'Twitch',
        notes: [],
    },
];

export const CONFIGURED_PLUGINS = [
    {
        key: 'plugin:a3f91c07',
        outputId: 'a3f91c07',
        targetTitle: null,
        title: 'GoodGame',
    },
    {
        key: 'plugin:b7c20e11',
        outputId: 'b7c20e11',
        targetTitle: 'Main channel',
        title: 'Twitch',
    },
];

export const ASKED_PLATFORM: Partial<ResolvedPlatformDto> = {
    title: 'VK/OK/Boosty',
    color: '#2787f5',
    selected: null,
    source: null,
};

export const GUESSED_PLATFORM: Partial<ResolvedPlatformDto> = {
    title: 'OK',
    color: '#ff7700',
    selected: 'OK',
    source: TargetTitle,
};

export const CHOSEN_PLATFORM: Partial<ResolvedPlatformDto> = {
    title: 'Boosty',
    color: '#f15f2c',
    selected: 'Boosty',
    source: User,
};

export const DETECTED_TWITCH_PLATFORM: ResolvedPlatformDto = {
    title: 'Twitch',
    color: '#a970ff',
    choices: [],
    selected: null,
    source: null,
};

export const GUESSED_TARGET: StreamTargetDto = {
    ...SHARED_TARGET,
    platform: {...SHARED_TARGET.platform, guess: 'OK'},
};

export const DETECTED_TWITCH_TARGET: StreamTargetDto = {
    ...SHARED_TARGET,
    platform: {
        title: 'Twitch',
        color: '#a970ff',
        isKnown: true,
        choices: [],
        guess: null,
    },
};

export const BOOSTY_CARD_PLATFORMS: Record<string, CardPlatformDto> = {[SHARED_TARGET.key]: BOOSTY_CHOICE};

export const CHANGED_KEY_TARGET: StreamTargetDto = {...SHARED_TARGET, keyId: '0b1e2f3a'};

export const NO_GUESS: Partial<PlatformDto> = {
    choices: SHARED_PLATFORM_CHOICES,
    guess: null,
};

export const SHARED_SERVER_PLATFORM: Partial<PlatformDto> = {
    title: 'VK/OK/Boosty',
    isKnown: true,
    choices: SHARED_PLATFORM_CHOICES,
    guess: null,
};

export const MAIN_KEY_WARNING_NOTE_KEYS = [
    {
        key: 'main',
        textKeys: [],
    },
    {
        key: 'plugin:a3f91c07',
        textKeys: [],
    },
    {
        key: 'plugin:b7c20e11',
        textKeys: ['stats.sameKeyAsMain'],
    },
];

export const CHOSEN_BOOSTY_SELECTION: Partial<ResolvedPlatformDto> = {selected: 'Boosty', source: PlatformSourceEnum.User};

export const OWNED_SHARED_TARGET: StreamTargetDto = {
    ...SHARED_TARGET,
    key: `plugin:${GOODGAME_TARGET_ID}`,
};

export const OWNED_TWIN_TARGET: StreamTargetDto = {
    ...SHARED_TARGET,
    key: `plugin:${TWITCH_TARGET_ID}`,
};

const HIDDEN_SHARED_CARD: HiddenCardDto = {
    key: SHARED_TARGET.key,
    title: 'VK/OK/Boosty',
    targetTitle: 'Night show',
    origin: OutputOriginEnum.Plugin,
};

export const ORDER_SETTINGS: SettingsDto = {
    ...DEFAULT_SETTINGS,
    cardOrder: ['main', SHARED_TARGET.key],
};

export const HIDDEN_SETTINGS: SettingsDto = {
    ...DEFAULT_SETTINGS,
    hiddenCards: [HIDDEN_SHARED_CARD],
};

export const PLATFORM_SETTINGS: SettingsDto = {
    ...DEFAULT_SETTINGS,
    cardPlatforms: BOOSTY_CARD_PLATFORMS,
};

export const SHARED_CARD_RENAMES: Record<string, string> = {[SHARED_TARGET.key]: OWNED_SHARED_TARGET.key};

export const SHARED_KEY_ID = 'c4d8e2f1';

const NAMELESS_TWITCH_TARGET: StreamTargetDto = {
    ...DETECTED_TWITCH_TARGET,
    key: `plugin:${TWITCH_TARGET_ID}`,
    targetTitle: null,
};

const OTHER_KEY_TARGET: StreamTargetDto = {
    ...CHANGED_KEY_TARGET,
    key: 'plugin:other-key',
};

const NO_KEY_TARGET: StreamTargetDto = {
    ...SHARED_TARGET,
    key: 'plugin:no-key',
    keyId: null,
};

const SECOND_NO_KEY_TARGET: StreamTargetDto = {
    ...NO_KEY_TARGET,
    key: 'plugin:second-no-key',
};

export const SHARED_KEY_TARGETS: StreamTargetDto[] = [
    SHARED_TARGET,
    NAMELESS_TWITCH_TARGET,
    OTHER_KEY_TARGET,
    NO_KEY_TARGET,
    SECOND_NO_KEY_TARGET,
];

const NIGHT_SHOW_KEY_NOTE: NoteDto = {
    textKey: 'stats.sameKeyAsTarget',
    values: {name: 'Night show'},
    type: 'warning',
};

export const SHARED_KEY_NOTES: NoteDto[][] = [
    [],
    [NIGHT_SHOW_KEY_NOTE],
    [],
    [],
    [],
];
