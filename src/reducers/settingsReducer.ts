import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import isPlainObject from 'lodash/isPlainObject';
import mapKeys from 'lodash/mapKeys';
import omit from 'lodash/omit';
import pick from 'lodash/pick';
import uniq from 'lodash/uniq';
import uniqBy from 'lodash/uniqBy';

import {storageService} from '__services/storageService';
import {
    CardPlatformChoiceDto,
    HiddenCardDto,
    SettingsDto,
} from '__types/app/settings';
import {LanguageEnum} from '__types/i18n/language';
import {GeneralStatKeyEnum, OutputStatKeyEnum} from '__types/stats/statKeys';
import {ThemeModeEnum} from '__types/theme';
import {DEFAULT_SETTINGS, VISIBILITY_SETTING_KEYS} from '__utils/consts';

import {SETTINGS_SLICE_NAME} from './consts';

export type SettingsReducer = SettingsDto;

const slice = createSlice({
    name: SETTINGS_SLICE_NAME,
    initialState: storageService.loadSettings,
    reducers: {
        setPort: (state, {payload}: PayloadAction<number>) => {
            state.port = payload;
        },
        setIsShowGeneralCard: (state, {payload}: PayloadAction<boolean>) => {
            state.isShowGeneralCard = payload;
        },
        setIsShowOutputCards: (state, {payload}: PayloadAction<boolean>) => {
            state.isShowOutputCards = payload;
        },
        setLanguage: (state, {payload}: PayloadAction<LanguageEnum>) => {
            state.language = payload;
        },
        setThemeMode: (state, {payload}: PayloadAction<ThemeModeEnum>) => {
            state.themeMode = payload;
        },
        setIsMockEnabled: (state, {payload}: PayloadAction<boolean>) => {
            state.isMockEnabled = payload;
        },
        setIsAutoUpdateEnabled: (state, {payload}: PayloadAction<boolean>) => {
            state.isAutoUpdateEnabled = payload;
        },
        setIsJournalEnabled: (state, {payload}: PayloadAction<boolean>) => {
            state.isJournalEnabled = payload;
        },
        setLastUpdateCheckAt: (state, {payload}: PayloadAction<number>) => {
            state.lastUpdateCheckAt = payload;
        },
        setLastNotifiedVersion: (state, {payload}: PayloadAction<string>) => {
            state.lastNotifiedVersion = payload;
        },
        setCardOrder: (state, {payload}: PayloadAction<string[]>) => {
            state.cardOrder = payload;
        },
        setCardPlatform: (state, {payload}: PayloadAction<CardPlatformChoiceDto>) => {
            const {cardKey, platform, keyId} = payload;

            if (!isPlainObject(state.cardPlatforms)) {
                state.cardPlatforms = {};
            }

            state.cardPlatforms[cardKey] = {platform, keyId};
        },
        resetCardPlatform: (state, {payload}: PayloadAction<string>) => {
            state.cardPlatforms = isPlainObject(state.cardPlatforms) ? omit(state.cardPlatforms, payload) : {};
        },
        renameCards: (state, {payload}: PayloadAction<Record<string, string>>) => {
            const renamedCards = state.hiddenCards.map(card => ({...card, key: payload[card.key] ?? card.key}));

            state.cardOrder = uniq(state.cardOrder.map(key => payload[key] ?? key));
            state.hiddenCards = uniqBy(renamedCards, 'key');
            state.cardPlatforms = isPlainObject(state.cardPlatforms) ? mapKeys(state.cardPlatforms, (_platform, key) => payload[key] ?? key) : {};
        },
        setHiddenOutputStats: (state, {payload}: PayloadAction<OutputStatKeyEnum[]>) => {
            state.hiddenOutputStats = payload;
        },
        setHiddenGeneralStats: (state, {payload}: PayloadAction<GeneralStatKeyEnum[]>) => {
            state.hiddenGeneralStats = payload;
        },
        hideCard: (state, {payload}: PayloadAction<HiddenCardDto>) => {
            const otherCards = state.hiddenCards.filter(({key}) => key !== payload.key);
            state.hiddenCards = [...otherCards, payload];
        },
        showCard: (state, {payload}: PayloadAction<string>) => {
            state.hiddenCards = state.hiddenCards.filter(({key}) => key !== payload);
        },
        resetVisibility: state => {
            Object.assign(state, pick(DEFAULT_SETTINGS, VISIBILITY_SETTING_KEYS));
        },
    },
});

export default slice;
