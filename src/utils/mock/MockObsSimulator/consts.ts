import {
    BridgeConfiguredTargetDto,
    GpuStatsDto,
    SystemMemoryDto,
} from '__types/bridge';
import type {BridgeOutputDto} from '__types/bridge';
import {MockConnectionDropDto, MockTargetDto} from '__types/mock';
import {ObsOutputStatusDto} from '__types/obs/responses';
import type {
    ObsSceneCollectionListDto,
    ObsStreamServiceDto,
    ObsVideoSettingsDto,
} from '__types/obs/responses';
import {BYTES_IN_GIGABYTE} from '__utils/consts';

export const MOCK_FPS = 60;
export const MOCK_MAIN_OUTPUT_NAME = 'adv_stream';
export const MOCK_TWITCH_OUTPUT_NAME = 'multi-output';
const MOCK_TWITCH_OUTPUT_ID = '5be0c1d2';
const MOCK_TWITCH_TARGET_ID = '1204816325';
const MOCK_TWITCH_SERVER = 'rtmp://ingest.global-contribute.live-video.net';
const MOCK_GOODGAME_OUTPUT_ID = '9a41e7f3';
const MOCK_GOODGAME_TARGET_ID = '1873350946';
const MOCK_GOODGAME_SERVER = 'rtmp://msk.goodgame.ru:1940';
export const MOCK_MAIN_KEY_ID = 'c4d8e2f1';
export const MOCK_TWITCH_DELAY_SEC = 5;
export const MOCK_FIRST_STREAM_DELAY_SEC = 10;
export const MOCK_CONNECTION_DROP_PERIOD_SEC = 180;
export const MOCK_STREAM_RESTART_SEC = 155;

export const MOCK_CONNECTION_DROPS: MockConnectionDropDto[] = [
    {startSec: 60, endSec: 70},
    {startSec: 150, endSec: 162},
];

export const MOCK_SCENE_COLLECTION = 'Mock scenes';
const MOCK_SHARED_SERVER_OUTPUT_ID = '6f2a9c41';
export const MOCK_SHARED_SERVER_CARD_KEY = `plugin:${MOCK_SHARED_SERVER_OUTPUT_ID}`;

export const MOCK_EXTRA_TARGETS: MockTargetDto[] = [
    {
        outputName: MOCK_TWITCH_OUTPUT_NAME,
        outputId: MOCK_GOODGAME_OUTPUT_ID,
        targetId: MOCK_GOODGAME_TARGET_ID,
        server: MOCK_GOODGAME_SERVER,
        minKbps: 3900,
        maxKbps: 4300,
    },
    {
        outputName: 'vk-live-output',
        outputId: '3d8c4f15',
        server: 'rtmp://rtmp.vkvideo.ru',
        minKbps: 4700,
        maxKbps: 5100,
    },
    {
        outputName: 'shared-server-output',
        outputId: MOCK_SHARED_SERVER_OUTPUT_ID,
        server: 'rtmp://vsu.mycdn.me/input',
        minKbps: 5800,
        maxKbps: 6200,
    },
];

export const MOCK_CONFIGURED_TARGETS: BridgeConfiguredTargetDto[] = [
    {
        id: MOCK_TWITCH_OUTPUT_ID,
        targetId: MOCK_TWITCH_TARGET_ID,
        name: MOCK_TWITCH_OUTPUT_NAME,
        server: MOCK_TWITCH_SERVER,
        title: 'Main channel',
    },
    {
        id: MOCK_GOODGAME_OUTPUT_ID,
        targetId: MOCK_GOODGAME_TARGET_ID,
        name: MOCK_TWITCH_OUTPUT_NAME,
        server: MOCK_GOODGAME_SERVER,
        title: 'Night show',
    },
    {
        id: '71b3a5d8',
        keyId: MOCK_MAIN_KEY_ID,
        targetId: '905527718',
        name: MOCK_TWITCH_OUTPUT_NAME,
        server: 'rtmp://a.rtmp.youtube.com/live2',
        title: 'Copy of main',
    },
];

export const MOCK_OFF_STREAM_STATUS: ObsOutputStatusDto = {
    outputActive: false,
    outputReconnecting: false,
    outputTimecode: '00:00:00.000',
    outputDuration: 0,
    outputCongestion: 0,
    outputBytes: 0,
    outputSkippedFrames: 0,
    outputTotalFrames: 0,
};

export const MOCK_GPU: Omit<GpuStatsDto, 'usage' | 'encoder'> = {
    name: 'NVIDIA GeForce RTX 4070 SUPER',
    memoryInBytes: 5.3 * BYTES_IN_GIGABYTE,
    isSharedMemory: false,
};

export const MOCK_SYSTEM_MEMORY: SystemMemoryDto = {
    used: 14.2 * BYTES_IN_GIGABYTE,
    total: 31.9 * BYTES_IN_GIGABYTE,
};

export const OBS_OUTPUT_NOT_FOUND_CODE = 600;
export const OBS_UNKNOWN_REQUEST_CODE = 204;

export const MOCK_SERVICE_SETTINGS: ObsStreamServiceDto = {
    streamServiceType: 'rtmp_common',
    streamServiceSettings: {
        service: 'YouTube - RTMPS',
        server: 'rtmps://a.rtmps.youtube.com:443/live2',
    },
};

export const MOCK_VIDEO_SETTINGS: ObsVideoSettingsDto = {
    fpsNumerator: MOCK_FPS,
    fpsDenominator: 1,
};

export const MOCK_SCENE_COLLECTION_LIST: ObsSceneCollectionListDto = {
    currentSceneCollectionName: MOCK_SCENE_COLLECTION,
    sceneCollections: [MOCK_SCENE_COLLECTION],
};

export const MOCK_TWITCH_TARGET: Pick<BridgeOutputDto, 'id' | 'name' | 'server' | 'targetId'> = {
    name: MOCK_TWITCH_OUTPUT_NAME,
    server: MOCK_TWITCH_SERVER,
    id: MOCK_TWITCH_OUTPUT_ID,
    targetId: MOCK_TWITCH_TARGET_ID,
};
