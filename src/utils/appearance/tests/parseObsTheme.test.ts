import {
    describe,
    expect,
    it,
} from 'vitest';

import {DARK_THEME_COLORS} from '__utils/theme';

import {parseObsTheme} from '../parseObsTheme';

import {
    ACRI_BRIDGE_THEME,
    ACRI_THEME,
    CUSTOM_DARK_THEME,
    DARK_THEME_WITHOUT_OPTIONAL,
    LIGHT_COLORS,
    OBS_ORIGINAL_THEME,
    OWN_DARK_THEME,
    OWN_LIGHT_THEME,
    UNREADABLE_FALLBACK_THEME,
    UNREADABLE_THEME,
} from './consts';

describe('parseObsTheme', () => {
    it('takes every color of the bridge theme', () => {
        expect(parseObsTheme(ACRI_BRIDGE_THEME)).toEqual(ACRI_THEME);
    });

    it('reads a theme it saved itself', () => {
        expect(parseObsTheme(ACRI_THEME)).toEqual(ACRI_THEME);
    });

    it('derives the optional colors from the background and the text', () => {
        const parsed = parseObsTheme(DARK_THEME_WITHOUT_OPTIONAL);

        expect(parsed?.colors.primary).toBe(DARK_THEME_COLORS.primary);
        expect(parsed?.colors.textMuted).toBe('#a3a3a3');
        expect(parsed?.colors.input).toBe(parsed?.colors.border);
    });

    it('decides the darkness by the background, not by the mark in the theme file', () => {
        expect(parseObsTheme({isDark: true, colors: LIGHT_COLORS})?.isDark).toBe(false);
    });

    it('drops the colors of a theme whose text is hard to read on its cards', () => {
        expect(parseObsTheme(UNREADABLE_THEME)).toEqual(UNREADABLE_FALLBACK_THEME);
    });

    it('guesses the darkness from the background when the bridge cannot tell it', () => {
        expect(parseObsTheme({colors: LIGHT_COLORS})?.isDark).toBe(false);
    });

    it('falls back to its own palette when there are only light and dark, as in OBS 28 and 29', () => {
        expect(parseObsTheme(OBS_ORIGINAL_THEME)).toEqual(OWN_LIGHT_THEME);

        expect(parseObsTheme(CUSTOM_DARK_THEME)).toEqual(OWN_DARK_THEME);
    });

    it.each([
        [12, 12],
        [8, 8],
        [100, 20],
        ['12', null],
        [Number.NaN, null],
    ])('takes the OBS font size %s as %s', (fontScale, expected) => {
        expect(parseObsTheme({...ACRI_BRIDGE_THEME, fontScale})?.fontScale).toBe(expected);
    });

    it.each([
        ['nothing', undefined],
        ['a string', 'dark'],
        ['a theme without colors and darkness', {id: 'com.obsproject.System'}],
    ])('gives nothing for %s', (_case, theme) => {
        expect(parseObsTheme(theme)).toBeNull();
    });
});
