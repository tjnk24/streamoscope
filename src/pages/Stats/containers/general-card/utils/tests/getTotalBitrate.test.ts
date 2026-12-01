import {
    describe,
    expect,
    it,
} from 'vitest';

import {getTotalBitrate} from '../getTotalBitrate';

import {
    GONE_TARGET_OUTPUTS,
    LIVE_OUTPUTS,
    LIVE_WITHOUT_BITRATE_OUTPUTS,
    OFF_AND_UNKNOWN_OUTPUTS,
    TARGETS,
} from './consts';

describe('getTotalBitrate', () => {
    it('adds up the streams that are live', () => {
        expect(getTotalBitrate(TARGETS, LIVE_OUTPUTS)).toEqual({kbps: 12000.5, liveCount: 3});
    });

    it('skips the streams that are off or unknown to the view', () => {
        expect(getTotalBitrate(TARGETS, OFF_AND_UNKNOWN_OUTPUTS)).toEqual({kbps: 6000, liveCount: 1});
    });

    it('counts a live stream without a bitrate yet as live with zero', () => {
        expect(getTotalBitrate(TARGETS, LIVE_WITHOUT_BITRATE_OUTPUTS)).toEqual({kbps: 6000, liveCount: 2});
    });

    it('ignores outputs of targets that are gone', () => {
        expect(getTotalBitrate(TARGETS, GONE_TARGET_OUTPUTS)).toEqual({kbps: 6000, liveCount: 1});
    });
});
