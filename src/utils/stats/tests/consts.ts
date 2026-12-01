import type {LagViewDto} from '__types/stats/views';

export const ZERO_COUNTS: LagViewDto = {
    skipped: 0,
    total: 0,
    recentSkipped: 0,
    recentTotal: 0,
};

export const SECOND_SAMPLE_COUNTS: LagViewDto = {
    skipped: 2,
    total: 60,
    recentSkipped: 2,
    recentTotal: 60,
};

export const RESTART_COUNTS: LagViewDto = {
    skipped: 0,
    total: 0,
    recentSkipped: 6,
    recentTotal: 1200,
};

export const MINUTE_OLD_COUNTS: LagViewDto = {
    skipped: 5,
    total: 5400,
    recentSkipped: 0,
    recentTotal: 3600,
};

export const MINUTE_RESET_COUNTS: LagViewDto = {
    skipped: 3,
    total: 120,
    recentSkipped: 0,
    recentTotal: 0,
};
