import type {Nullable} from 'infrastructure/common';

import {HealthLevelEnum} from '__types/stats/views';

export const getLimitLevel = (value: number, limit: Nullable<number>) => (
    limit && value >= limit ? HealthLevelEnum.Bad : undefined
);
