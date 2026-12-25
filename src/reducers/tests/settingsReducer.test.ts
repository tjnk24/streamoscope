import {
    describe,
    expect,
    it,
} from 'vitest';

import settingsSlice from '../settingsReducer';

import {
    CARD_RENAMES,
    RENAMED_CARD_SETTINGS,
    SAVED_CARD_SETTINGS,
} from './consts';

const {renameCards} = settingsSlice.actions;

describe('settingsReducer', () => {
    it('moves the order, the hidden state and the chosen platform of a card to its new key', () => {
        expect(settingsSlice.reducer(SAVED_CARD_SETTINGS, renameCards(CARD_RENAMES))).toEqual(RENAMED_CARD_SETTINGS);
    });
});
