import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {getBridgeData} from '../batch/getBridgeData';
import {BridgeWatch} from '../BridgeWatch';

import {
    BRIDGE_PUBLISHED_AT,
    EMPTY_PAIRS,
    FAILED_PARAMETER_PAIRS,
    NEXT_EMPTY_PAIRS,
    NEXT_PUBLISHED_PAIRS,
    PUBLISHED_PAIRS,
} from './consts';

describe('BridgeWatch', () => {
    beforeEach(() => {
        vi.setSystemTime((BRIDGE_PUBLISHED_AT + 1) * 1000);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('dropStaleData', () => {
        it('keeps the data until it stands still for 8 seconds', () => {
            const watch = new BridgeWatch();

            expect(watch.dropStaleData(PUBLISHED_PAIRS, 0)).toBe(PUBLISHED_PAIRS);
            expect(watch.dropStaleData(NEXT_PUBLISHED_PAIRS, 1000)).toBe(NEXT_PUBLISHED_PAIRS);
            expect(watch.dropStaleData(NEXT_PUBLISHED_PAIRS, 9000)).toBe(NEXT_PUBLISHED_PAIRS);
            expect(getBridgeData(watch.dropStaleData(NEXT_PUBLISHED_PAIRS, 9001))).toBeNull();
        });

        it.each([
            ['an hour ago', 3600],
            ['an hour ahead of the clock', -3600],
        ])('drops data left from the last start of OBS: %s', (_case, ageSec) => {
            vi.setSystemTime((BRIDGE_PUBLISHED_AT + ageSec) * 1000);

            const watch = new BridgeWatch();

            expect(getBridgeData(watch.dropStaleData(PUBLISHED_PAIRS, 0))).toBeNull();
            expect(getBridgeData(watch.dropStaleData(PUBLISHED_PAIRS, 1000))).toBeNull();
        });

        it('keeps the data when the clock of the computer jumps', () => {
            const watch = new BridgeWatch();
            watch.dropStaleData(PUBLISHED_PAIRS, 0);

            vi.setSystemTime((BRIDGE_PUBLISHED_AT + 3600) * 1000);

            expect(watch.dropStaleData(NEXT_PUBLISHED_PAIRS, 1000)).toBe(NEXT_PUBLISHED_PAIRS);
        });

        it('leaves a refused request as it is', () => {
            expect(new BridgeWatch().dropStaleData(FAILED_PARAMETER_PAIRS, 0)).toBe(FAILED_PARAMETER_PAIRS);
        });
    });

    describe('checkMissing', () => {
        it('counts time and not checks', () => {
            const watch = new BridgeWatch();

            expect(watch.checkMissing(EMPTY_PAIRS, false, 0)).toBe(false);
            expect(watch.checkMissing(NEXT_EMPTY_PAIRS, false, 20)).toBe(false);
            expect(watch.checkMissing(EMPTY_PAIRS, false, 40)).toBe(false);
            expect(watch.checkMissing(NEXT_EMPTY_PAIRS, false, 1000)).toBe(false);
            expect(watch.checkMissing(EMPTY_PAIRS, false, 2000)).toBe(false);
            expect(watch.checkMissing(NEXT_EMPTY_PAIRS, false, 3000)).toBe(true);
        });

        it('waits while the picture in OBS stands still', () => {
            const watch = new BridgeWatch();
            watch.checkMissing(EMPTY_PAIRS, false, 0);

            expect(watch.checkMissing(EMPTY_PAIRS, false, 1000)).toBe(false);
            expect(watch.checkMissing(EMPTY_PAIRS, false, 2000)).toBe(false);
            expect(watch.checkMissing(EMPTY_PAIRS, false, 3000)).toBe(false);
        });

        it('counts a long pause between checks as one check', () => {
            const watch = new BridgeWatch();
            watch.checkMissing(EMPTY_PAIRS, false, 0);

            expect(watch.checkMissing(NEXT_EMPTY_PAIRS, false, 3_600_000)).toBe(false);
        });

        it('starts over once the bridge answers or the scene collection changes', () => {
            const watch = new BridgeWatch();
            watch.checkMissing(EMPTY_PAIRS, false, 0);
            watch.checkMissing(NEXT_EMPTY_PAIRS, false, 1000);
            watch.checkMissing(EMPTY_PAIRS, false, 2000);

            expect(watch.checkMissing(NEXT_EMPTY_PAIRS, true, 3000)).toBe(false);
            expect(watch.checkMissing(EMPTY_PAIRS, false, 4000)).toBe(false);
            expect(watch.checkMissing(NEXT_EMPTY_PAIRS, false, 5000)).toBe(false);

            watch.resetMissing();

            expect(watch.checkMissing(EMPTY_PAIRS, false, 6000)).toBe(false);
        });
    });
});
