import {
    describe,
    expect,
    it,
} from 'vitest';

import {getJournalTargetLabel} from '../getJournalTargetLabel';

import {
    KNOWN_PLATFORM_TARGET,
    MEASURED_PLUGIN_TARGET,
    NAMED_PLUGIN_TARGET,
    TARGET,
} from './consts';

describe('getJournalTargetLabel', () => {
    it('never shows the host of an unknown server', () => {
        expect(getJournalTargetLabel(TARGET)).toBe('Main');
    });

    it('names a plugin output of an unknown server by the output', () => {
        expect(getJournalTargetLabel(NAMED_PLUGIN_TARGET)).toBe('multi-output');
    });

    it('names a known platform', () => {
        expect(getJournalTargetLabel(KNOWN_PLATFORM_TARGET)).toBe('Twitch');
    });

    it('adds the fingerprint of the output so that outputs of the same name differ', () => {
        expect(getJournalTargetLabel(MEASURED_PLUGIN_TARGET)).toBe('multi-output@a3f91c07');
    });
});
