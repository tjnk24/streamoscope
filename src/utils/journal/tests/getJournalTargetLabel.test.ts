import {
    describe,
    expect,
    it,
} from 'vitest';

import {OutputOriginEnum, StreamTargetDto} from '__types/targets';

import {getJournalTargetLabel} from '../getJournalTargetLabel';

import {TARGET} from './consts';

const {Plugin} = OutputOriginEnum;

describe('getJournalTargetLabel', () => {
    it('never shows the host of an unknown server', () => {
        expect(getJournalTargetLabel(TARGET)).toBe('Main');
    });

    it('names a plugin output of an unknown server by the output', () => {
        const pluginTarget: StreamTargetDto = {
            ...TARGET,
            origin: Plugin,
            outputName: 'multi-output',
        };

        expect(getJournalTargetLabel(pluginTarget)).toBe('multi-output');
    });

    it('names a known platform', () => {
        const twitchTarget: StreamTargetDto = {
            ...TARGET,
            platform: {
                title: 'Twitch',
                color: '#000',
                isKnown: true,
                choices: [],
                guess: null,
            },
        };

        expect(getJournalTargetLabel(twitchTarget)).toBe('Twitch');
    });

    it('adds the fingerprint of the output so that outputs of the same name differ', () => {
        const measuredTarget: StreamTargetDto = {
            ...TARGET,
            origin: Plugin,
            outputName: 'multi-output',
            outputId: 'a3f91c07',
        };

        expect(getJournalTargetLabel(measuredTarget)).toBe('multi-output@a3f91c07');
    });
});
