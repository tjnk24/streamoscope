import {
    describe,
    expect,
    it,
} from 'vitest';

import {LagCounter} from '../LagCounter';

import {
    MINUTE_OLD_COUNTS,
    MINUTE_RESET_COUNTS,
    RESTART_COUNTS,
    SECOND_SAMPLE_COUNTS,
    ZERO_COUNTS,
} from './consts';

describe('LagCounter', () => {
    it('counts from the first sample', () => {
        const counter = new LagCounter();

        expect(counter.add(0, 28, 1000)).toEqual(ZERO_COUNTS);

        expect(counter.add(1000, 30, 1060)).toEqual(SECOND_SAMPLE_COUNTS);
    });

    it('starts again from the next sample after a restart', () => {
        const counter = new LagCounter();
        counter.add(0, 28, 1000);
        counter.add(1000, 30, 1060);
        counter.restart();

        expect(counter.add(2000, 31, 1120)).toMatchObject({skipped: 0, total: 0});
        expect(counter.add(3000, 35, 1180)).toMatchObject({skipped: 4, total: 60});
    });

    it('keeps the last minute across a restart', () => {
        const counter = new LagCounter();
        counter.add(0, 0, 0);
        counter.add(10_000, 4, 600);
        counter.restart();

        expect(counter.add(20_000, 6, 1200)).toEqual(RESTART_COUNTS);
    });

    it('starts again when OBS counters go down', () => {
        const counter = new LagCounter();
        counter.add(0, 50, 5000);

        expect(counter.add(1000, 3, 100)).toEqual(ZERO_COUNTS);
    });

    it('forgets lag older than a minute', () => {
        const counter = new LagCounter();
        counter.add(0, 0, 0);

        expect(counter.add(30_000, 5, 1800).recentSkipped).toBe(5);

        expect(counter.add(90_001, 5, 5400)).toEqual(MINUTE_OLD_COUNTS);
    });

    it('keeps the start when only the last minute is reset', () => {
        const counter = new LagCounter();
        counter.add(0, 10, 1000);
        counter.add(1000, 12, 1060);
        counter.resetRecent();

        expect(counter.add(2000, 13, 1120)).toEqual(MINUTE_RESET_COUNTS);
    });
});
