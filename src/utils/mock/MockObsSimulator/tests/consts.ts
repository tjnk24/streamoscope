import {ObsRequestDto} from '__types/obs/requests';
import {ObsOutputStatusDto, ObsStatsDto} from '__types/obs/responses';

export const FIRST_ANSWER_MS = 30_000;
export const RESTARTED_ANSWER_MS = 173_000;

export const STATUS_AND_STATS_REQUESTS: ObsRequestDto[] = [
    {requestType: 'GetStreamStatus'},
    {requestType: 'GetStats'},
];

export const RESTARTED_STREAM_STATUS: Partial<ObsOutputStatusDto> = {
    outputActive: true,
    outputDuration: 8000,
    outputTotalFrames: 480,
};

export const STATS_AFTER_RESTART: Partial<ObsStatsDto> = {
    outputTotalFrames: 480,
    renderTotalFrames: 10_380,
};
