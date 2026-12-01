import type {ObsThemeColorsDto} from '__types/theme';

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
