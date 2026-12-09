import {
    describe,
    expect,
    it,
} from 'vitest';

import {HealthLevelEnum} from '__types/stats/views';

import {getLimitLevel} from '../getLimitLevel';

describe('getLimitLevel', () => {
    it.each([
        ['below the limit', 89.9, 90, undefined],
        ['exactly the limit', 90, 90, HealthLevelEnum.Bad],
        ['above the limit', 97.5, 90, HealthLevelEnum.Bad],
        ['an unknown limit', 30, null, undefined],
    ])('gives the right level for %s', (_name, value, limit, level) => {
        expect(getLimitLevel(value, limit)).toBe(level);
    });
});
