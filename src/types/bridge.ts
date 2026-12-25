import type {Nullable} from 'infrastructure/common';

import {ObsThemeColorsDto} from './theme';
import {BridgeUpdateDto} from './update/bridgeUpdate';

export type BridgeOutputStatsDto = {
    isActive: boolean;
    totalBytes: number;
    totalFrames: number;
    droppedFrames: number;
    durationMs: number;
    congestion: number;
    isReconnecting: boolean;
};

export type BridgeOutputDto = {
    name: string;
    server: string;
    id?: string;
    keyId?: string;
    targetId?: string;
    stats?: BridgeOutputStatsDto;
};

export type MeasuredBridgeOutputDto = {
    name: string;
    server: string;
    id: string;
    keyId?: string;
    targetId?: string;
    stats: BridgeOutputStatsDto;
};

export type BridgeConfiguredTargetDto = {
    id: string;
    keyId?: string;
    targetId?: string;
    name: string;
    server: string;
    title?: string;
};

type CpuStatsDto = {
    usage: number;
};

export type GpuStatsDto = {
    name?: Nullable<string>;
    usage: number;
    encoder: number;
    memoryInBytes: number;
    isSharedMemory: boolean;
};

export type SystemMemoryDto = {
    used: number;
    total: number;
};

export type HardwareDto = {
    cpu: Nullable<CpuStatsDto>;
    gpu: Nullable<GpuStatsDto>;
    systemMemory: Nullable<SystemMemoryDto>;
};

export type BridgeThemeDto = {
    id?: string;
    isDark?: boolean;
    colors?: Partial<ObsThemeColorsDto>;
    fontScale?: number;
};

export type BridgeDataDto = {
    bridgeVersion?: number;
    updated: number;
    sampledAtMs?: number;
    sceneCollection?: string;
    outputs: BridgeOutputDto[];
    configuredTargets?: BridgeConfiguredTargetDto[];
    mainKeyId?: string;
    cpu?: CpuStatsDto;
    gpu?: GpuStatsDto;
    systemMemory?: SystemMemoryDto;
    update?: BridgeUpdateDto;
    theme?: BridgeThemeDto;
};
