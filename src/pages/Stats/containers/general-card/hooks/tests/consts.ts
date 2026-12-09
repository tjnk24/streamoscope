import {BaseStore} from '__reducers';
import {HardwareDto} from '__types/bridge';
import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';
import {GeneralStatKeyEnum} from '__types/stats/statKeys';
import {
    GeneralViewDto,
    HealthLevelEnum,
    OutputViewDto,
} from '__types/stats/views';
import {BYTES_IN_GIGABYTE, OFF_OUTPUT_VIEW} from '__utils/consts';

const {Identified, Closed} = ConnectionStatusEnum;

const {Bad} = HealthLevelEnum;

const {
    Fps,
    FrameTime,
    Rendering,
    Encoding,
    Memory,
    TotalBitrate,
    Gpu,
    GpuMemory,
    SystemMemory,
    Cpu,
    GpuEncoder,
} = GeneralStatKeyEnum;

const LIVE_VIEW: OutputViewDto = {
    ...OFF_OUTPUT_VIEW,
    isActive: true,
    kbps: 4000,
};

export const GENERAL_VIEW: GeneralViewDto = {
    fps: 59.94,
    targetFps: 60,
    frameTime: 1.234,
    memoryInMb: 480,
    encoding: {
        skipped: 10,
        total: 760,
        recentSkipped: 3,
        recentTotal: 60,
    },
    rendering: {
        skipped: 1,
        total: 760,
        recentSkipped: 0,
        recentTotal: 60,
    },
    advices: [],
};

const HARDWARE: HardwareDto = {
    cpu: {
        usage: 5.43,
    },
    gpu: {
        name: 'NVIDIA GeForce RTX 4070 SUPER',
        usage: 43.71,
        encoder: 19.4,
        memoryInBytes: 5.3 * BYTES_IN_GIGABYTE,
        isSharedMemory: false,
    },
    systemMemory: {
        used: 14.2 * BYTES_IN_GIGABYTE,
        total: 31.9 * BYTES_IN_GIGABYTE,
    },
};

export const STATE = {
    connection: {
        status: Identified,
    },
    stats: {
        targets: [
            {key: 'main'},
            {key: 'plugin:5be0c1d2'},
        ],
        view: {
            outputs: {
                'main': LIVE_VIEW,
                'plugin:5be0c1d2': {
                    ...LIVE_VIEW,
                    kbps: 2500.6,
                },
            },
            general: GENERAL_VIEW,
            now: 2000,
        },
        hardware: HARDWARE,
    },
    settings: {
        hiddenGeneralStats: [],
    },
} as unknown as BaseStore;

export const MARKUP_TAG_PATTERN = /<[^>]+>/g;

export const ONE_STREAM_KEYS: GeneralStatKeyEnum[] = [
    Fps,
    FrameTime,
    Rendering,
    Encoding,
    Memory,
];

export const VISIBLE_KEYS: GeneralStatKeyEnum[] = [
    TotalBitrate,
    Fps,
    FrameTime,
    Rendering,
    Encoding,
    Gpu,
    GpuMemory,
    SystemMemory,
];

export const OBS_CARD_VALUES: Partial<Record<GeneralStatKeyEnum, string>> = {
    [TotalBitrate]: 'units.megabitsPerSecond 6.5',
    [Fps]: '59.94',
    [FrameTime]: 'units.milliseconds 1.2',
    [Encoding]: '10 of 760, 3 of 60',
    [Rendering]: '1 of 760, 0 of 60',
    [Cpu]: '5.4%',
    [Gpu]: '43.7%',
    [GpuEncoder]: '19.4%',
    [GpuMemory]: 'units.gigabytes 5.3',
    [Memory]: 'units.megabytes 480',
    [SystemMemory]: 'units.gigabytesOf 14.2 31.9',
};

export const WAITING_VALUES: Partial<Record<GeneralStatKeyEnum, string>> = {
    [Fps]: '—',
    [FrameTime]: '—',
    [Encoding]: '—',
    [Rendering]: '—',
    [Memory]: '—',
};

export const ONE_STREAM_STATE: BaseStore = {
    ...STATE,
    stats: {
        ...STATE.stats,
        targets: [STATE.stats.targets[0]],
        hardware: {
            cpu: null,
            gpu: null,
            systemMemory: null,
        },
    },
};

export const CLOSED_STATE: BaseStore = {
    ...STATE,
    connection: {
        ...STATE.connection,
        status: Closed,
    },
};

export const WAITING_STATE: BaseStore = {
    ...STATE,
    stats: {
        ...STATE.stats,
        view: {
            ...STATE.stats.view,
            general: null,
        },
        hardware: {
            ...HARDWARE,
            gpu: null,
        },
    },
};

export const HIDDEN_ROWS_STATE: BaseStore = {
    ...STATE,
    settings: {
        ...STATE.settings,
        hiddenGeneralStats: [Cpu, Memory, GpuEncoder],
    },
};

const LIMIT_HARDWARE: HardwareDto = {
    cpu: {
        usage: 90,
    },
    gpu: {
        name: 'NVIDIA GeForce RTX 4070 SUPER',
        usage: 95,
        encoder: 90,
        memoryInBytes: 5.3 * BYTES_IN_GIGABYTE,
        isSharedMemory: false,
    },
    systemMemory: {
        used: 30 * BYTES_IN_GIGABYTE,
        total: 32 * BYTES_IN_GIGABYTE,
    },
};

export const LIMIT_STATE: BaseStore = {
    ...STATE,
    stats: {
        ...STATE.stats,
        view: {
            ...STATE.stats.view,
            general: {
                ...GENERAL_VIEW,
                frameTime: 16.7,
            },
        },
        hardware: LIMIT_HARDWARE,
    },
};

export const LIMIT_LEVELS: Partial<Record<GeneralStatKeyEnum, HealthLevelEnum>> = {
    [FrameTime]: Bad,
    [Cpu]: Bad,
    [Gpu]: Bad,
    [GpuEncoder]: Bad,
    [SystemMemory]: Bad,
};
