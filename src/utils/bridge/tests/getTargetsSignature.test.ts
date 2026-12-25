import {
    describe,
    expect,
    it,
} from 'vitest';

import {getTargetsSignature} from '../batch/getTargetsSignature';

import {
    CHANGED_TARGET_PAIRS,
    LATER_SAMPLE_PAIRS,
    LIVE_TARGET_PAIRS,
    STOPPED_TARGET_PAIRS,
} from './consts';

describe('getTargetsSignature', () => {
    it('stays the same while only the numbers of the outputs change', () => {
        expect(getTargetsSignature(LATER_SAMPLE_PAIRS)).toBe(getTargetsSignature(LIVE_TARGET_PAIRS));
    });

    it.each([
        ['the settings of a target change', CHANGED_TARGET_PAIRS],
        ['an output stops', STOPPED_TARGET_PAIRS],
        ['the bridge disappears', []],
    ])('changes when %s', (_case, pairs) => {
        expect(getTargetsSignature(pairs)).not.toBe(getTargetsSignature(LIVE_TARGET_PAIRS));
    });
});
