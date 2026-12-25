export type MockOutputStateDto = {
    bytes: number;
    totalFrames: number;
    skippedFrames: number;
    startedAt: number;
};

export type MockConnectionDropDto = {
    startSec: number;
    endSec: number;
};

export type MockTargetDto = {
    outputName: string;
    outputId: string;
    targetId?: string;
    server: string;
    minKbps: number;
    maxKbps: number;
};
