import type {Nullable} from 'infrastructure/common';

import type {AdviceTracker} from '__utils/stats/AdviceTracker';
import type {RecentCounter} from '__utils/stats/RecentCounter';

import {ObsOutputStatusDto} from '../obs/responses';

import {GraphPointDto, OutputViewDto} from './views';

type OutputBytesSampleDto = {
    time: number;
    clockMs: number;
    bytes: number;
};

export type RecentSampleDto = {
    time: number;
    count: number;
    total: number;
};

export type LagStartDto = {
    skipped: number;
    total: number;
};

export type OutputSampleDto = {
    status: Nullable<ObsOutputStatusDto>;
    time: number;
    clockMs: number;
};

export type OutputStateDto = {
    previous: Nullable<OutputBytesSampleDto>;
    graph: GraphPointDto[];
    isLineBroken: boolean;
    recent: RecentCounter;
    advice: AdviceTracker;
    view: OutputViewDto;
};
