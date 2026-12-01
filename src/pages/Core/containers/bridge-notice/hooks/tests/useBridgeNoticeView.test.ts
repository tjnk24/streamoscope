import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {storeState} from '__tests/mocks/reactRedux';

import {useBridgeNoticeView} from '../useBridgeNoticeView';

import {
    CLOSED_STATE,
    DOCK_WINDOW,
    ONE_MISSING_CHECK_STATE,
    SCRIPT_NOTICE_VIEW,
    STATE,
    WORKING_BRIDGE_STATE,
} from './consts';

vi.mock('react-redux', () => import('__tests/mocks/reactRedux'));

describe('useBridgeNoticeView', () => {
    beforeAll(() => {
        vi.stubGlobal('window', DOCK_WINDOW);
    });

    afterAll(() => {
        vi.unstubAllGlobals();
    });

    it('shows the notice with the script path when the bridge did not answer', () => {
        storeState.mockReturnValue(STATE);

        expect(useBridgeNoticeView()).toEqual(SCRIPT_NOTICE_VIEW);
    });

    it('waits for a second check before showing', () => {
        storeState.mockReturnValue(ONE_MISSING_CHECK_STATE);

        expect(useBridgeNoticeView().isShown).toBe(false);
    });

    it('stays hidden when the bridge works', () => {
        storeState.mockReturnValue(WORKING_BRIDGE_STATE);

        expect(useBridgeNoticeView().isShown).toBe(false);
    });

    it('stays hidden while OBS is not connected', () => {
        storeState.mockReturnValue(CLOSED_STATE);

        expect(useBridgeNoticeView().isShown).toBe(false);
    });

});
