import {
    describe,
    expect,
    it,
} from 'vitest';

import {discoverTargets} from '../discoverTargets';

import {
    CONFIGURED_PAIRS,
    CONFIGURED_PLUGINS,
    DISABLED_STOPPED_CARDS,
    DISABLED_STOPPED_PAIRS,
    DISABLED_STOPPING_CARDS,
    DISABLED_STOPPING_PAIRS,
    EDITED_LIVE_CARDS,
    EDITED_LIVE_PAIRS,
    EDITED_STOPPED_CARDS,
    EDITED_STOPPED_PAIRS,
    FEWER_OUTPUTS_BY_NAME_PAIRS,
    FEWER_OUTPUTS_PAIRS,
    MAIN_KEY_CONFIGURED_BRIDGE_PAIR,
    MAIN_KEY_STARTED_BRIDGE_PAIR,
    NO_MAIN_KEY_PAIRS,
    NO_STATS_PAIRS,
    OFFLINE_OUTPUTS_PAIR,
    OTHER_PLUGINS_KEYS,
    OTHER_PLUGINS_PAIRS,
    PLUGIN_STREAM_PAIR,
    SAME_NAME_NOTE,
    SAME_NAME_PAIRS,
    SAME_NAME_PLUGINS,
    SAME_NAME_TARGET,
    SERVICE_PAIR,
    SETTINGS_DIALOG_PAIRS,
    STARTED_TARGET_KEYS,
    STARTED_TARGET_PAIRS,
    TWIN_CARDS,
    TWINS_PAIRS,
    MAIN_KEY_WARNING_NOTE_KEYS,
} from './consts';

describe('discoverTargets', () => {
    it('gives each output of the same name its own card, platform and key from the bridge', () => {
        const targets = discoverTargets(SAME_NAME_PAIRS);

        const plugins = targets
            ?.slice(1)
            .map(({key, outputId, platform, notes}) => ({
                key,
                outputId,
                title: platform.title,
                notes,
            }));

        expect(targets?.[0]).toMatchObject({key: 'main', outputId: null});

        expect(plugins).toEqual(SAME_NAME_PLUGINS);
    });

    it('keeps one card with the warning when the bridge passes no statistics', () => {
        const targets = discoverTargets(NO_STATS_PAIRS);

        expect(targets).toHaveLength(2);

        expect(targets?.[1]).toMatchObject(SAME_NAME_TARGET);
        expect(targets?.[1].notes).toEqual([SAME_NAME_NOTE]);
    });

    it('keeps one card with the warning when the bridge sees fewer outputs than OBS', () => {
        const targets = discoverTargets(FEWER_OUTPUTS_PAIRS);

        expect(targets?.map(({key}) => key)).toEqual(['main', 'plugin:multi-output']);
    });

    it('gives the targets the bridge knows a card before they start', () => {
        const targets = discoverTargets(CONFIGURED_PAIRS);

        const plugins = targets
            ?.slice(1)
            .map(({key, outputId, targetTitle, platform}) => ({
                key,
                outputId,
                targetTitle,
                title: platform.title,
            }));

        expect(plugins).toEqual(CONFIGURED_PLUGINS);
    });

    it('adds no card for the temporary output of the obs-multi-rtmp settings dialog', () => {
        const keysWithoutDialog = discoverTargets(CONFIGURED_PAIRS)?.map(({key}) => key);
        const keysWithDialog = discoverTargets(SETTINGS_DIALOG_PAIRS)?.map(({key}) => key);

        expect(keysWithDialog).toEqual(keysWithoutDialog);
    });

    it('fills the card of a target from its started output', () => {
        const targets = discoverTargets(STARTED_TARGET_PAIRS);

        expect(targets?.map(({key}) => key)).toEqual(STARTED_TARGET_KEYS);
        expect(targets?.[2].targetTitle).toBe('Main channel');
    });

    it('adds outputs of other plugins after they start', () => {
        const targets = discoverTargets(OTHER_PLUGINS_PAIRS);

        expect(targets?.map(({key}) => key)).toEqual(OTHER_PLUGINS_KEYS);
    });

    it.each([
        ['before the target starts', OFFLINE_OUTPUTS_PAIR, MAIN_KEY_CONFIGURED_BRIDGE_PAIR],
        ['after the target starts', PLUGIN_STREAM_PAIR, MAIN_KEY_STARTED_BRIDGE_PAIR],
    ])('warns on the card of a target with the stream key of the main stream %s', (_case, outputsPair, bridgePair) => {
        const targets = discoverTargets([SERVICE_PAIR, outputsPair, bridgePair]);

        const noteKeys = targets?.map(({key, notes}) => ({
            key,
            textKeys: notes.map(({textKey}) => textKey),
        }));

        expect(noteKeys).toEqual(MAIN_KEY_WARNING_NOTE_KEYS);
    });

    it.each([
        ['keeps one card for a running target after its address changes', EDITED_LIVE_PAIRS, EDITED_LIVE_CARDS],
        ['keeps one card after the changed target stops', EDITED_STOPPED_PAIRS, EDITED_STOPPED_CARDS],
        ['drops the card of a stopped target once it is disabled', DISABLED_STOPPED_PAIRS, DISABLED_STOPPED_CARDS],
        ['keeps the card of a disabled target until it stops', DISABLED_STOPPING_PAIRS, DISABLED_STOPPING_CARDS],
        ['shows both targets with one address and key even if OBS lists more outputs', TWINS_PAIRS, TWIN_CARDS],
    ])('%s', (_case, pairs, expectedCards) => {
        const cards = discoverTargets(pairs)?.slice(1);

        expect(cards).toHaveLength(expectedCards.length);
        expect(cards).toMatchObject(expectedCards);
    });

    it('does not warn without the key fingerprint of the main stream', () => {
        const targets = discoverTargets(NO_MAIN_KEY_PAIRS);

        expect(targets?.flatMap(({notes}) => notes)).toEqual([]);
    });

    it('keeps one card by name without the waiting targets when the bridge sees fewer outputs than OBS', () => {
        const targets = discoverTargets(FEWER_OUTPUTS_BY_NAME_PAIRS);

        expect(targets?.map(({key}) => key)).toEqual(['main', 'plugin:multi-output']);
    });
});
