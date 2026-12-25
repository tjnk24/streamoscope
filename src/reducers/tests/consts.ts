import {SettingsDto} from '__types/app/settings';
import {OutputOriginEnum} from '__types/targets';
import type {ObsThemeColorsDto} from '__types/theme';
import {DEFAULT_SETTINGS} from '__utils/consts';

const BRIDGE_THEME_COLORS: Partial<ObsThemeColorsDto> = {
    window: '#d3d3d3',
    base: '#e5e5e5',
    text: '#0a0a0a',
};

export const BRIDGE_THEME_WINDOW = {
    STREAMOSCOPE_OBS_THEME: {
        id: 'com.obsproject.Yami.Light',
        isDark: false,
        colors: BRIDGE_THEME_COLORS,
    },
};

export const CARD_RENAMES: Record<string, string> = {'plugin:b7c20e11': 'plugin:1204816325'};

export const SAVED_CARD_SETTINGS: SettingsDto = {
    ...DEFAULT_SETTINGS,
    cardOrder: ['plugin:b7c20e11', 'main', 'plugin:1204816325'],
    hiddenCards: [
        {
            key: 'plugin:b7c20e11',
            title: 'Twitch',
            targetTitle: 'Main channel',
            origin: OutputOriginEnum.Plugin,
        },
    ],
    cardPlatforms: {
        'plugin:b7c20e11': {platform: 'OK', keyId: 'c4d8e2f1'},
        'plugin:a3f91c07': {platform: 'Boosty', keyId: null},
    },
};

export const RENAMED_CARD_SETTINGS: SettingsDto = {
    ...DEFAULT_SETTINGS,
    cardOrder: ['plugin:1204816325', 'main'],
    hiddenCards: [
        {
            key: 'plugin:1204816325',
            title: 'Twitch',
            targetTitle: 'Main channel',
            origin: OutputOriginEnum.Plugin,
        },
    ],
    cardPlatforms: {
        'plugin:1204816325': {platform: 'OK', keyId: 'c4d8e2f1'},
        'plugin:a3f91c07': {platform: 'Boosty', keyId: null},
    },
};
