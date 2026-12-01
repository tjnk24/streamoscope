import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import connectionSlice from '../connectionReducer';

import {BRIDGE_THEME_WINDOW} from './consts';

describe('connectionReducer', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('starts with the theme the bridge wrote next to the dock page', () => {
        vi.stubGlobal('window', BRIDGE_THEME_WINDOW);

        const {obsTheme} = connectionSlice.getInitialState();

        expect(obsTheme?.isDark).toBe(false);
        expect(obsTheme?.colors.base).toBe('#e5e5e5');
    });

    it('starts without a theme when there is neither the file nor a saved theme', () => {
        vi.stubGlobal('window', {});

        expect(connectionSlice.getInitialState().obsTheme).toBeNull();
    });
});
