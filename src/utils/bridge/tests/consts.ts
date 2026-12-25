import {
    BridgeDataDto,
    BridgeOutputDto,
    BridgeOutputStatsDto,
} from '__types/bridge';
import {RequestResultPairDto} from '__types/obs/requests';
import {ObsProfileParameterDto} from '__types/obs/responses';
import {UpdateStageEnum, UpdateStatusDto} from '__types/update/bridgeUpdate';
import {EMPTY_BRIDGE_PARAMETER} from '__utils/consts';

export const UPDATE_STATUS: UpdateStatusDto = {
    version: '0.2.0',
    stage: UpdateStageEnum.Downloading,
    percent: 42,
    error: null,
    updated: 1793400000,
};

export const BRIDGE_PUBLISHED_AT = 1_800_000_000;

export const BRIDGE_SCENE_COLLECTION = 'Main scenes';

const BRIDGE_DATA: BridgeDataDto = {
    bridgeVersion: 2,
    updated: BRIDGE_PUBLISHED_AT,
    sceneCollection: BRIDGE_SCENE_COLLECTION,
    outputs: [],
};

export const BRIDGE_PARAMETER: ObsProfileParameterDto = {
    parameterValue: JSON.stringify(BRIDGE_DATA),
};

const OLD_BRIDGE_DATA: BridgeDataDto = {
    bridgeVersion: 1,
    updated: BRIDGE_PUBLISHED_AT,
    outputs: [],
};

export const OLD_BRIDGE_PARAMETER: ObsProfileParameterDto = {
    parameterValue: JSON.stringify(OLD_BRIDGE_DATA),
};

const BRIDGE_DATA_WITHOUT_TIME: Record<string, unknown> = {
    bridgeVersion: 2,
    updated: 'now',
    outputs: [],
};

export const BRIDGE_PARAMETER_WITHOUT_TIME: ObsProfileParameterDto = {
    parameterValue: JSON.stringify(BRIDGE_DATA_WITHOUT_TIME),
};

const BRIDGE_DATA_WITHOUT_OUTPUTS: Partial<BridgeDataDto> = {
    bridgeVersion: 2,
    updated: BRIDGE_PUBLISHED_AT,
};

export const BRIDGE_PARAMETER_WITHOUT_OUTPUTS: ObsProfileParameterDto = {
    parameterValue: JSON.stringify(BRIDGE_DATA_WITHOUT_OUTPUTS),
};

export const CONFIGURED_BRIDGE_DATA: BridgeDataDto = {
    bridgeVersion: 8,
    updated: BRIDGE_PUBLISHED_AT,
    outputs: [],
    configuredTargets: [
        {
            id: 'b7c20e11',
            name: 'multi-output',
            server: 'rtmp://live.twitch.tv',
            title: 'Main channel',
        },
        {
            id: 'a3f91c07',
            name: 'multi-output',
            server: 'rtmp://msk.goodgame.ru:1940',
        },
        {
            id: 'a3f91c07',
            name: 'multi-output',
            server: 'rtmp://msk.goodgame.ru:1940',
        },
        {
            id: '5d1e88b0',
            name: 'multi-output',
            server: 'rtmp://live.youtube.com',
        },
    ],
};

const INCOMPLETE_TARGETS: Record<string, unknown>[] = [
    {
        id: 'b7c20e11',
        name: 'multi-output',
        server: 'rtmp://live.twitch.tv',
    },
    {
        name: 'multi-output',
        server: 'rtmp://live.youtube.com',
    },
    {
        id: '5d1e88b0',
        name: 'multi-output',
    },
];

export const BRIDGE_DATA_WITHOUT_TARGETS: BridgeDataDto = {
    ...CONFIGURED_BRIDGE_DATA,
    configuredTargets: undefined,
};

export const INCOMPLETE_BRIDGE_DATA: Record<string, unknown> = {
    ...CONFIGURED_BRIDGE_DATA,
    configuredTargets: INCOMPLETE_TARGETS,
};

export const FAILED_UPDATE_STATUS: Record<string, unknown> = {
    ...UPDATE_STATUS,
    stage: 'failed',
    error: 'signature',
};

const LIVE_OUTPUT_STATS: BridgeOutputStatsDto = {
    isActive: true,
    totalBytes: 1000,
    totalFrames: 60,
    droppedFrames: 0,
    durationMs: 1000,
    congestion: 0,
    isReconnecting: false,
};

const LIVE_OUTPUT: BridgeOutputDto = {
    name: 'multi-output',
    server: 'rtmp://live.twitch.tv',
    id: 'b7c20e11',
    targetId: '1204816325',
    stats: LIVE_OUTPUT_STATS,
};

const LIVE_BRIDGE_DATA: BridgeDataDto = {
    bridgeVersion: 11,
    updated: BRIDGE_PUBLISHED_AT,
    sampledAtMs: 1000,
    outputs: [LIVE_OUTPUT],
    configuredTargets: [
        {
            id: 'b7c20e11',
            targetId: '1204816325',
            name: 'multi-output',
            server: 'rtmp://live.twitch.tv',
        },
    ],
};

const LATER_OUTPUT: BridgeOutputDto = {
    ...LIVE_OUTPUT,
    stats: {...LIVE_OUTPUT_STATS, totalBytes: 2000},
};

const STOPPED_OUTPUT: BridgeOutputDto = {
    ...LIVE_OUTPUT,
    stats: {...LIVE_OUTPUT_STATS, isActive: false},
};

const LATER_BRIDGE_DATA: BridgeDataDto = {
    ...LIVE_BRIDGE_DATA,
    sampledAtMs: 2000,
    outputs: [LATER_OUTPUT],
};

const STOPPED_BRIDGE_DATA: BridgeDataDto = {
    ...LIVE_BRIDGE_DATA,
    outputs: [STOPPED_OUTPUT],
};

const CHANGED_BRIDGE_DATA: BridgeDataDto = {
    ...LIVE_BRIDGE_DATA,
    configuredTargets: [
        {
            id: '8a754522',
            targetId: '1204816325',
            name: 'multi-output',
            server: 'rtmp://live.twitch.tv',
        },
    ],
};

export const LIVE_TARGET_PAIRS: RequestResultPairDto[] = [
    {
        request: {requestType: 'GetProfileParameter'},
        result: {
            requestType: 'GetProfileParameter',
            requestStatus: {result: true, code: 100},
            responseData: {
                parameterValue: JSON.stringify(LIVE_BRIDGE_DATA),
            },
        },
    },
];

export const LATER_SAMPLE_PAIRS: RequestResultPairDto[] = [
    {
        request: {requestType: 'GetProfileParameter'},
        result: {
            requestType: 'GetProfileParameter',
            requestStatus: {result: true, code: 100},
            responseData: {
                parameterValue: JSON.stringify(LATER_BRIDGE_DATA),
            },
        },
    },
];

export const STOPPED_TARGET_PAIRS: RequestResultPairDto[] = [
    {
        request: {requestType: 'GetProfileParameter'},
        result: {
            requestType: 'GetProfileParameter',
            requestStatus: {result: true, code: 100},
            responseData: {
                parameterValue: JSON.stringify(STOPPED_BRIDGE_DATA),
            },
        },
    },
];

export const CHANGED_TARGET_PAIRS: RequestResultPairDto[] = [
    {
        request: {requestType: 'GetProfileParameter'},
        result: {
            requestType: 'GetProfileParameter',
            requestStatus: {result: true, code: 100},
            responseData: {
                parameterValue: JSON.stringify(CHANGED_BRIDGE_DATA),
            },
        },
    },
];

const NEXT_BRIDGE_PARAMETER: ObsProfileParameterDto = {
    parameterValue: JSON.stringify({...BRIDGE_DATA, updated: BRIDGE_PUBLISHED_AT + 1}),
};

export const PUBLISHED_PAIRS: RequestResultPairDto[] = [
    {
        request: {requestType: 'GetStats'},
        result: {
            requestType: 'GetStats',
            requestStatus: {result: true, code: 100},
            responseData: {renderTotalFrames: 60},
        },
    },
    {
        request: {requestType: 'GetProfileParameter'},
        result: {
            requestType: 'GetProfileParameter',
            requestStatus: {result: true, code: 100},
            responseData: BRIDGE_PARAMETER,
        },
    },
];

export const NEXT_PUBLISHED_PAIRS: RequestResultPairDto[] = [
    {
        request: {requestType: 'GetStats'},
        result: {
            requestType: 'GetStats',
            requestStatus: {result: true, code: 100},
            responseData: {renderTotalFrames: 120},
        },
    },
    {
        request: {requestType: 'GetProfileParameter'},
        result: {
            requestType: 'GetProfileParameter',
            requestStatus: {result: true, code: 100},
            responseData: NEXT_BRIDGE_PARAMETER,
        },
    },
];

export const EMPTY_PAIRS: RequestResultPairDto[] = [
    {
        request: {requestType: 'GetStats'},
        result: {
            requestType: 'GetStats',
            requestStatus: {result: true, code: 100},
            responseData: {renderTotalFrames: 60},
        },
    },
    {
        request: {requestType: 'GetProfileParameter'},
        result: {
            requestType: 'GetProfileParameter',
            requestStatus: {result: true, code: 100},
            responseData: EMPTY_BRIDGE_PARAMETER,
        },
    },
];

export const NEXT_EMPTY_PAIRS: RequestResultPairDto[] = [
    {
        request: {requestType: 'GetStats'},
        result: {
            requestType: 'GetStats',
            requestStatus: {result: true, code: 100},
            responseData: {renderTotalFrames: 120},
        },
    },
    {
        request: {requestType: 'GetProfileParameter'},
        result: {
            requestType: 'GetProfileParameter',
            requestStatus: {result: true, code: 100},
            responseData: EMPTY_BRIDGE_PARAMETER,
        },
    },
];

export const FAILED_PARAMETER_PAIRS: RequestResultPairDto[] = [
    {
        request: {requestType: 'GetProfileParameter'},
        result: {
            requestType: 'GetProfileParameter',
            requestStatus: {result: false, code: 207},
        },
    },
];
