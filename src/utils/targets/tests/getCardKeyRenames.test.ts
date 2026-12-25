import {
    describe,
    expect,
    it,
} from 'vitest';

import {DEFAULT_SETTINGS} from '__utils/consts';

import {getCardKeyRenames} from '../getCardKeyRenames';

import {
    HIDDEN_SETTINGS,
    ORDER_SETTINGS,
    OWNED_SHARED_TARGET,
    OWNED_TWIN_TARGET,
    PLATFORM_SETTINGS,
    SHARED_CARD_RENAMES,
    SHARED_TARGET,
} from './consts';

describe('getCardKeyRenames', () => {
    it.each([
        ['card order', ORDER_SETTINGS],
        ['hidden cards', HIDDEN_SETTINGS],
        ['chosen platforms', PLATFORM_SETTINGS],
    ])('finds the previous key of a card in the %s', (_case, settings) => {
        expect(getCardKeyRenames([OWNED_SHARED_TARGET], settings)).toEqual(SHARED_CARD_RENAMES);
    });

    it('gives the previous key to the first of two targets with one address and key', () => {
        expect(getCardKeyRenames([OWNED_SHARED_TARGET, OWNED_TWIN_TARGET], ORDER_SETTINGS)).toEqual(SHARED_CARD_RENAMES);
    });

    it('renames nothing when the key is the same or was not saved', () => {
        expect(getCardKeyRenames([SHARED_TARGET], ORDER_SETTINGS)).toEqual({});
        expect(getCardKeyRenames([OWNED_SHARED_TARGET], DEFAULT_SETTINGS)).toEqual({});
    });
});
