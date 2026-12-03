import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {MockObsSimulator} from '../MockObsSimulator';

import {
    FIRST_ANSWER_MS,
    RESTARTED_ANSWER_MS,
    RESTARTED_STREAM_STATUS,
    STATS_AFTER_RESTART,
    STATUS_AND_STATS_REQUESTS,
} from './consts';

describe('MockObsSimulator', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it.each([
        [5000, false],
        [69_000, false],
        [70_000, true],
        [79_000, true],
        [80_000, false],
        [165_000, true],
        [172_000, false],
        [250_000, true],
    ])('at %i ms after the mocks start, lost connection is %s', (now, isLost) => {
        vi.spyOn(performance, 'now').mockReturnValue(0);

        const simulator = new MockObsSimulator();

        vi.spyOn(performance, 'now').mockReturnValue(now);

        expect(simulator.isConnectionLost()).toBe(isLost);
    });

    it('restarts the stream during the second drop and keeps the rendered frames', () => {
        vi.spyOn(performance, 'now').mockReturnValue(0);

        const simulator = new MockObsSimulator();

        vi.spyOn(performance, 'now').mockReturnValue(FIRST_ANSWER_MS);
        simulator.answer(STATUS_AND_STATS_REQUESTS);

        vi.spyOn(performance, 'now').mockReturnValue(RESTARTED_ANSWER_MS);

        const [streamStatus, stats] = simulator.answer(STATUS_AND_STATS_REQUESTS);

        expect(streamStatus.responseData).toMatchObject(RESTARTED_STREAM_STATUS);
        expect(stats.responseData).toMatchObject(STATS_AFTER_RESTART);
    });
});
