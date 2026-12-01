import {
    describe,
    expect,
    it,
} from 'vitest';

import {SettingsDto} from '__types/app/settings';

import {resolveTargetPlatform} from '../resolveTargetPlatform';

import {
    ASKED_PLATFORM,
    BOOSTY_CARD_PLATFORMS,
    BOOSTY_CHOICE,
    CHANGED_KEY_TARGET,
    CHOSEN_PLATFORM,
    DETECTED_TWITCH_PLATFORM,
    DETECTED_TWITCH_TARGET,
    GUESSED_PLATFORM,
    GUESSED_TARGET,
    SHARED_TARGET,
    CHOSEN_BOOSTY_SELECTION,
} from './consts';

describe('resolveTargetPlatform', () => {
    it('asks when there is neither a choice nor a guess', () => {
        expect(resolveTargetPlatform(SHARED_TARGET, {})).toMatchObject(ASKED_PLATFORM);
    });

    it('takes the guess from the target name', () => {
        expect(resolveTargetPlatform(GUESSED_TARGET, {})).toMatchObject(GUESSED_PLATFORM);
    });

    it('lets the choice of the user win over the guess', () => {
        expect(resolveTargetPlatform(GUESSED_TARGET, BOOSTY_CARD_PLATFORMS)).toMatchObject(CHOSEN_PLATFORM);
    });

    it('drops the choice when the stream key changed', () => {

        expect(resolveTargetPlatform(CHANGED_KEY_TARGET, BOOSTY_CARD_PLATFORMS)).toMatchObject({selected: null, source: null});
    });

    it.each([
        ['the card does not know its key', {...SHARED_TARGET, keyId: null}, BOOSTY_CHOICE],
        ['the choice was made without the key', SHARED_TARGET, {...BOOSTY_CHOICE, keyId: null}],
    ])('keeps the choice when %s', (_case, target, choice) => {
        expect(resolveTargetPlatform(target, {[target.key]: choice})).toMatchObject(CHOSEN_BOOSTY_SELECTION);
    });

    it.each([
        ['a platform outside the choices', {[SHARED_TARGET.key]: {...BOOSTY_CHOICE, platform: 'Twitch'}}],
        ['a choice that is not an object', {[SHARED_TARGET.key]: 'Boosty'}],
        ['a platform that is not a string', {[SHARED_TARGET.key]: {...BOOSTY_CHOICE, platform: 5}}],
        ['choices that are not an object', 'Boosty'],
    ])('skips %s', (_case, cardPlatforms) => {
        const storedPlatforms = cardPlatforms as unknown as SettingsDto['cardPlatforms'];

        expect(resolveTargetPlatform(SHARED_TARGET, storedPlatforms)).toMatchObject({selected: null, source: null});
    });

    it('leaves a card off the shared servers as detected', () => {
        expect(resolveTargetPlatform(DETECTED_TWITCH_TARGET, BOOSTY_CARD_PLATFORMS)).toEqual(DETECTED_TWITCH_PLATFORM);
    });
});
