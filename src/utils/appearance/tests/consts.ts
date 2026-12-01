import {theme} from 'antd';
import type {MappingAlgorithm} from 'antd';

import {BridgeThemeDto} from '__types/bridge';
import {ObsThemeDto} from '__types/theme';
import type {ObsThemeColorsDto} from '__types/theme';
import {DARK_THEME_COLORS, LIGHT_THEME_COLORS} from '__utils/theme';

export const ACRI_BRIDGE_THEME: BridgeThemeDto = {
    id: 'com.obsproject.Yami.Acri',
    isDark: true,
    colors: {
        window: '#101010',
        base: '#181819',
        text: '#FFFFFF',
        textMuted: '#969696',
        primary: '#131a30',
        border: '#28282a',
        input: '#28282a',
        inputBorder: '#616161',
    },
};

export const ACRI_THEME: ObsThemeDto = {
    isDark: true,
    colors: {
        window: '#101010',
        base: '#181819',
        text: '#ffffff',
        textMuted: '#969696',
        primary: '#131a30',
        border: '#28282a',
        input: '#28282a',
        inputBorder: '#616161',
    },
    fontScale: null,
};

export const LIGHT_THEME: ObsThemeDto = {
    isDark: false,
    colors: {
        window: '#d3d3d3',
        base: '#e5e5e5',
        text: '#0a0a0a',
        textMuted: '#646464',
        primary: '#8cb5ff',
        border: '#f5f5f5',
        input: '#f5f5f5',
        inputBorder: '#8c8c8c',
    },
    fontScale: null,
};

export const DARK_ALGORITHMS: MappingAlgorithm[] = [
    theme.darkAlgorithm,
    theme.compactAlgorithm,
];

export const LIGHT_ALGORITHMS: MappingAlgorithm[] = [
    theme.defaultAlgorithm,
    theme.compactAlgorithm,
];

const DARK_COLORS_WITHOUT_OPTIONAL: Partial<ObsThemeColorsDto> = {
    window: '#101010',
    base: '#181819',
    text: '#ffffff',
    primary: 'red',
};

export const LIGHT_COLORS: Partial<ObsThemeColorsDto> = {
    window: '#d3d3d3',
    base: '#e5e5e5',
    text: '#0a0a0a',
};

const UNREADABLE_COLORS: Partial<ObsThemeColorsDto> = {
    window: '#202020',
    base: '#303030',
    text: '#505050',
    primary: '#ff0000',
};

export const UNREADABLE_FALLBACK_THEME: ObsThemeDto = {
    isDark: true,
    colors: DARK_THEME_COLORS,
    fontScale: 12,
};

export const OBS_ORIGINAL_THEME: Record<string, unknown> = {
    id: 'com.obsproject.Yami.Original',
    isDark: false,
};

export const OWN_LIGHT_THEME: ObsThemeDto = {
    isDark: false,
    colors: LIGHT_THEME_COLORS,
    fontScale: null,
};

export const CUSTOM_DARK_THEME: Record<string, unknown> = {
    isDark: true,
    colors: {window: '#101010'},
};

export const OWN_DARK_THEME: ObsThemeDto = {
    isDark: true,
    colors: DARK_THEME_COLORS,
    fontScale: null,
};

export const UNREADABLE_THEME: Record<string, unknown> = {
    isDark: true,
    colors: UNREADABLE_COLORS,
    fontScale: 12,
};

export const DARK_THEME_WITHOUT_OPTIONAL: Record<string, unknown> = {isDark: true, colors: DARK_COLORS_WITHOUT_OPTIONAL};

export const CLASSIC_THEME: ObsThemeDto = {
    ...ACRI_THEME,
    colors: {
        ...ACRI_THEME.colors,
        window: '#3a393a',
        base: '#1f1e1f',
    },
};

export const CLASSIC_SEED: Parameters<typeof theme.darkAlgorithm>[0] = {
    ...theme.defaultSeed,
    colorBgBase: '#1f1e1f',
};

export const YAMI_SEED: Parameters<typeof theme.darkAlgorithm>[0] = {
    ...theme.defaultSeed,
    colorBgBase: DARK_THEME_COLORS.window,
};
