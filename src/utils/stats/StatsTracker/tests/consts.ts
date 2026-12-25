import {BridgeDataDto, BridgeOutputStatsDto} from '__types/bridge';
import {
    ObsRequestDto,
    ObsRequestResultDto,
    ObsRequestStatusDto,
    RequestResultPairDto,
} from '__types/obs/requests';
import {ObsOutputStatusDto, ObsStatsDto} from '__types/obs/responses';
import {HealthLevelEnum, LagViewDto} from '__types/stats/views';
import type {
    GeneralViewDto,
    GraphPointDto,
    OutputViewDto,
} from '__types/stats/views';
import {OutputOriginEnum, StreamTargetDto} from '__types/targets';

const {Main, Plugin} = OutputOriginEnum;

export const LAG: LagViewDto = {
    skipped: 0,
    total: 0,
    recentSkipped: 0,
    recentTotal: 3600,
};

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

const STATS: ObsStatsDto = {
    activeFps: 60,
    averageFrameRenderTime: 1.2,
    cpuUsage: 4,
    memoryUsage: 480,
    availableDiskSpace: 85000,
    renderSkippedFrames: 0,
    renderTotalFrames: 0,
    outputSkippedFrames: 0,
    outputTotalFrames: 0,
};

const STATS_REQUEST: ObsRequestDto = {requestType: 'GetStats'};

const SUCCESS_STATUS: ObsRequestStatusDto = {
    result: true,
    code: 100,
};

const STATS_RESULT: ObsRequestResultDto<ObsStatsDto> = {
    requestType: 'GetStats',
    requestStatus: SUCCESS_STATUS,
    responseData: STATS,
};

const STREAM_STATUS: ObsOutputStatusDto = {
    outputActive: true,
    outputReconnecting: false,
    outputTimecode: '00:00:10.000',
    outputDuration: 10000,
    outputCongestion: 0,
    outputBytes: 0,
    outputSkippedFrames: 0,
    outputTotalFrames: 0,
};

const STREAM_STATUS_REQUEST: ObsRequestDto = {requestType: 'GetStreamStatus'};

export const LIVE_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: STREAM_STATUS,
    },
};

const NEW_STREAM_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            ...STREAM_STATUS,
            outputTimecode: '00:00:15.000',
            outputDuration: 15_000,
        },
    },
};

export const OFFLINE_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            ...STREAM_STATUS,
            outputActive: false,
        },
    },
};

export const RECONNECTING_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            ...STREAM_STATUS,
            outputReconnecting: true,
        },
    },
};

const FAILED_STATUS_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: {
            result: false,
            code: 207,
        },
    },
};

export const VIDEO_SETTINGS_PAIR: RequestResultPairDto = {
    request: {
        requestType: 'GetVideoSettings',
    },
    result: {
        requestType: 'GetVideoSettings',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            fpsNumerator: 60000,
            fpsDenominator: 1001,
        },
    },
};

export const MEASURED_TARGET: StreamTargetDto = {
    ...MAIN_TARGET,
    key: 'plugin:b7c20e11',
    origin: Plugin,
    outputName: 'multi-output',
    outputId: 'b7c20e11',
};

const BRIDGE_UPDATED_AT = 1800000000;

const BRIDGE_OUTPUT_STATS: BridgeOutputStatsDto = {
    isActive: true,
    totalBytes: 0,
    totalFrames: 600,
    droppedFrames: 0,
    durationMs: 10000,
    congestion: 0.25,
    isReconnecting: false,
};

const FIRST_BRIDGE_DATA: BridgeDataDto = {
    bridgeVersion: 7,
    updated: BRIDGE_UPDATED_AT,
    sampledAtMs: 5000,
    outputs: [
        {
            name: 'multi-output',
            server: 'rtmp://live.twitch.tv',
            id: 'b7c20e11',
            stats: BRIDGE_OUTPUT_STATS,
        },
    ],
};

const SECOND_BRIDGE_DATA: BridgeDataDto = {
    ...FIRST_BRIDGE_DATA,
    sampledAtMs: 6000,
    outputs: [
        {
            name: 'multi-output',
            server: 'rtmp://live.twitch.tv',
            id: 'b7c20e11',
            stats: {
                ...BRIDGE_OUTPUT_STATS,
                totalBytes: 500000,
                totalFrames: 660,
                durationMs: 11000,
            },
        },
    ],
};

const BRIDGE_REQUEST: ObsRequestDto = {requestType: 'GetProfileParameter'};

export const FIRST_BRIDGE_PAIR: RequestResultPairDto = {
    request: BRIDGE_REQUEST,
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(FIRST_BRIDGE_DATA),
        },
    },
};

export const SECOND_BRIDGE_PAIR: RequestResultPairDto = {
    request: BRIDGE_REQUEST,
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(SECOND_BRIDGE_DATA),
        },
    },
};

export const OWNED_TARGET: StreamTargetDto = {
    ...MEASURED_TARGET,
    key: 'plugin:1204816325',
};

export const CHANGED_OWNED_TARGET: StreamTargetDto = {
    ...OWNED_TARGET,
    outputId: '8a754522',
};

const OWNED_FIRST_BRIDGE_DATA: BridgeDataDto = {
    ...FIRST_BRIDGE_DATA,
    outputs: FIRST_BRIDGE_DATA.outputs.map(output => ({...output, targetId: '1204816325'})),
};

const OWNED_SECOND_BRIDGE_DATA: BridgeDataDto = {
    ...SECOND_BRIDGE_DATA,
    outputs: SECOND_BRIDGE_DATA.outputs.map(output => ({...output, targetId: '1204816325'})),
};

export const OWNED_FIRST_BRIDGE_PAIR: RequestResultPairDto = {
    request: BRIDGE_REQUEST,
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(OWNED_FIRST_BRIDGE_DATA),
        },
    },
};

export const OWNED_SECOND_BRIDGE_PAIR: RequestResultPairDto = {
    request: BRIDGE_REQUEST,
    result: {
        requestType: 'GetProfileParameter',
        requestStatus: SUCCESS_STATUS,
        responseData: {
            parameterValue: JSON.stringify(OWNED_SECOND_BRIDGE_DATA),
        },
    },
};

const FIRST_LIVE_STATUS: ObsOutputStatusDto = {
    ...STREAM_STATUS,
    outputTimecode: '00:00:10.000',
    outputDuration: 10_000,
    outputCongestion: 0.1,
    outputBytes: 1_000_000,
    outputSkippedFrames: 0,
    outputTotalFrames: 600,
};

const SECOND_LIVE_STATUS: ObsOutputStatusDto = {
    ...STREAM_STATUS,
    outputTimecode: '00:00:11.000',
    outputDuration: 11_000,
    outputCongestion: 0.2,
    outputBytes: 1_500_000,
    outputSkippedFrames: 3,
    outputTotalFrames: 660,
};

const RESTARTED_LIVE_STATUS: ObsOutputStatusDto = {
    ...STREAM_STATUS,
    outputTimecode: '00:00:01.000',
    outputBytes: 2000,
    outputSkippedFrames: 0,
    outputTotalFrames: 60,
};

export const FIRST_LIVE_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: FIRST_LIVE_STATUS,
    },
};

export const SECOND_LIVE_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: SECOND_LIVE_STATUS,
    },
};

export const RESTARTED_LIVE_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: RESTARTED_LIVE_STATUS,
    },
};

const RESUMED_LIVE_STATUS: ObsOutputStatusDto = {
    ...SECOND_LIVE_STATUS,
    outputTimecode: '00:00:14.000',
    outputDuration: 14_000,
    outputBytes: 2_000_000,
};

const NEXT_RESUMED_LIVE_STATUS: ObsOutputStatusDto = {
    ...SECOND_LIVE_STATUS,
    outputTimecode: '00:00:15.000',
    outputDuration: 15_000,
    outputBytes: 2_500_000,
};

const CLOSE_LIVE_STATUS: ObsOutputStatusDto = {
    ...SECOND_LIVE_STATUS,
    outputDuration: 11_100,
};

export const CLOSE_LIVE_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: CLOSE_LIVE_STATUS,
    },
};

const STALLED_LIVE_STATUS: ObsOutputStatusDto = {
    ...SECOND_LIVE_STATUS,
    outputReconnecting: true,
};

export const STALLED_LIVE_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: STALLED_LIVE_STATUS,
    },
};

export const RESUMED_LIVE_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: RESUMED_LIVE_STATUS,
    },
};

export const NEXT_RESUMED_LIVE_PAIR: RequestResultPairDto = {
    request: STREAM_STATUS_REQUEST,
    result: {
        requestType: 'GetStreamStatus',
        requestStatus: SUCCESS_STATUS,
        responseData: NEXT_RESUMED_LIVE_STATUS,
    },
};

export const SECOND_LIVE_GRAPH: GraphPointDto[] = [
    {time: 2000, kbps: 4000, isLineStart: false},
];

export const RESUMED_LIVE_GRAPH: GraphPointDto[] = [
    {time: 2000, kbps: 4000, isLineStart: false},
    {time: 6000, kbps: 4000, isLineStart: true},
];

export const FIRST_STATS_PAIR: RequestResultPairDto = {
    request: STATS_REQUEST,
    result: {
        ...STATS_RESULT,
        responseData: {
            ...STATS,
            activeFps: 59.94,
            outputSkippedFrames: 10,
            outputTotalFrames: 1000,
            renderSkippedFrames: 0,
            renderTotalFrames: 1000,
        },
    },
};

export const SECOND_STATS_PAIR: RequestResultPairDto = {
    request: STATS_REQUEST,
    result: {
        ...STATS_RESULT,
        responseData: {
            ...STATS,
            activeFps: 59.94,
            outputSkippedFrames: 13,
            outputTotalFrames: 1060,
            renderSkippedFrames: 1,
            renderTotalFrames: 1060,
        },
    },
};

export const RESET_GRAPHS_LAG: LagViewDto = {
    skipped: 2,
    total: 60,
    recentSkipped: 0,
    recentTotal: 0,
};

export const SUSPENDED_STREAM_LAG: LagViewDto = {
    skipped: 4,
    total: 60,
    recentSkipped: 0,
    recentTotal: 0,
};

export const STATS_PAIR: RequestResultPairDto = {
    request: STATS_REQUEST,
    result: STATS_RESULT,
};

export const BRIDGE_SAMPLE_VIEW: Partial<OutputViewDto> = {
    kbps: 4000,
    timecode: '00:00:11.000',
    congestion: 0.25,
};

export const LIVE_OUTPUT_VIEW: Partial<OutputViewDto> = {
    isActive: true,
    kbps: null,
    dropped: 0,
    total: 600,
};

export const RESTARTED_OUTPUT_VIEW: Partial<OutputViewDto> = {
    kbps: null,
    dropped: 0,
    total: 60,
    recentDropped: 0,
    recentTotal: 0,
};

export const PAIRS_WITH_VIDEO_SETTINGS: RequestResultPairDto[] = [
    STATS_PAIR,
    LIVE_PAIR,
    VIDEO_SETTINGS_PAIR,
];

export const SECOND_LIVE_VIEW: Partial<OutputViewDto> = {
    isActive: true,
    isReconnecting: false,
    level: HealthLevelEnum.Bad,
    kbps: 4000,
    timecode: '00:00:11.000',
    dropped: 3,
    total: 660,
    recentDropped: 3,
    recentTotal: 60,
    congestion: 0.2,
};

export const OBS_GENERAL_VIEW: Partial<GeneralViewDto> = {
    fps: 59.94,
    frameTime: STATS.averageFrameRenderTime,
    memoryInMb: STATS.memoryUsage,
    encoding: {
        skipped: 3,
        total: 60,
        recentSkipped: 3,
        recentTotal: 60,
    },
    rendering: {
        skipped: 1,
        total: 60,
        recentSkipped: 1,
        recentTotal: 60,
    },
};

export const RENDER_28_OF_1000_PAIRS: RequestResultPairDto[] = [
    {
        request: STATS_REQUEST,
        result: {
            ...STATS_RESULT,
            responseData: {
                ...STATS,
                renderSkippedFrames: 28,
                renderTotalFrames: 1000,
            },
        },
    },
    OFFLINE_PAIR,
];

export const RENDER_30_OF_1060_PAIRS: RequestResultPairDto[] = [
    {
        request: STATS_REQUEST,
        result: {
            ...STATS_RESULT,
            responseData: {
                ...STATS,
                renderSkippedFrames: 30,
                renderTotalFrames: 1060,
            },
        },
    },
    OFFLINE_PAIR,
];

export const RENDER_31_OF_1120_PAIRS: RequestResultPairDto[] = [
    {
        request: STATS_REQUEST,
        result: {
            ...STATS_RESULT,
            responseData: {
                ...STATS,
                renderSkippedFrames: 31,
                renderTotalFrames: 1120,
            },
        },
    },
    LIVE_PAIR,
];

export const RENDER_35_OF_1180_PAIRS: RequestResultPairDto[] = [
    {
        request: STATS_REQUEST,
        result: {
            ...STATS_RESULT,
            responseData: {
                ...STATS,
                renderSkippedFrames: 35,
                renderTotalFrames: 1180,
            },
        },
    },
    LIVE_PAIR,
];

export const RENDER_35_OF_1180_NEW_STREAM_PAIRS: RequestResultPairDto[] = [
    RENDER_35_OF_1180_PAIRS[0],
    NEW_STREAM_PAIR,
];

export const OUTPUT_10_OF_1000_PAIRS: RequestResultPairDto[] = [
    {
        request: STATS_REQUEST,
        result: {
            ...STATS_RESULT,
            responseData: {
                ...STATS,
                outputSkippedFrames: 10,
                outputTotalFrames: 1000,
            },
        },
    },
    LIVE_PAIR,
];

export const OUTPUT_12_OF_1060_PAIRS: RequestResultPairDto[] = [
    {
        request: STATS_REQUEST,
        result: {
            ...STATS_RESULT,
            responseData: {
                ...STATS,
                outputSkippedFrames: 12,
                outputTotalFrames: 1060,
            },
        },
    },
    FAILED_STATUS_PAIR,
];

export const OUTPUT_13_OF_1120_PAIRS: RequestResultPairDto[] = [
    {
        request: STATS_REQUEST,
        result: {
            ...STATS_RESULT,
            responseData: {
                ...STATS,
                outputSkippedFrames: 13,
                outputTotalFrames: 1120,
            },
        },
    },
    LIVE_PAIR,
];

export const RENDER_10_OF_1000_PAIRS: RequestResultPairDto[] = [
    {
        request: STATS_REQUEST,
        result: {
            ...STATS_RESULT,
            responseData: {
                ...STATS,
                renderSkippedFrames: 10,
                renderTotalFrames: 1000,
            },
        },
    },
    LIVE_PAIR,
];

export const RENDER_12_OF_1060_PAIRS: RequestResultPairDto[] = [
    {
        request: STATS_REQUEST,
        result: {
            ...STATS_RESULT,
            responseData: {
                ...STATS,
                renderSkippedFrames: 12,
                renderTotalFrames: 1060,
            },
        },
    },
    LIVE_PAIR,
];
