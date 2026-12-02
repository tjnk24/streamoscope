import {GraphPointDto} from '__types/stats/views';

const BEFORE_GAP: GraphPointDto[] = [
    {time: 1000, kbps: 4000, isLineStart: false},
    {time: 2000, kbps: 4100, isLineStart: false},
];

const AFTER_GAP: GraphPointDto[] = [
    {time: 9000, kbps: 3900, isLineStart: true},
    {time: 10_000, kbps: 4000, isLineStart: false},
];

export const POINTS_WITH_GAP: GraphPointDto[] = [
    ...BEFORE_GAP,
    ...AFTER_GAP,
];

export const LINES_AROUND_GAP: GraphPointDto[][] = [
    BEFORE_GAP,
    AFTER_GAP,
];
