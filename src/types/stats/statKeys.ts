export enum OutputStatKeyEnum {
    Status = 'status',
    Bitrate = 'bitrate',
    Source = 'source',
    Timecode = 'timecode',
    Dropped = 'dropped',
    Recent = 'recent',
    Congestion = 'congestion',
}

export enum GeneralStatKeyEnum {
    TotalBitrate = 'totalBitrate',
    Fps = 'fps',
    FrameTime = 'frameTime',
    Encoding = 'encoding',
    Rendering = 'rendering',
    Cpu = 'cpu',
    Memory = 'memory',
    Gpu = 'gpu',
    GpuEncoder = 'gpuEncoder',
    GpuMemory = 'gpuMemory',
    SystemMemory = 'systemMemory',
}

export type StatKey = OutputStatKeyEnum | GeneralStatKeyEnum;
