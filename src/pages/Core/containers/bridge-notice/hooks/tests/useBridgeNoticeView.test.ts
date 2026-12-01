import {useSelector} from 'react-redux';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {BaseStore} from '__reducers';

import {useBridgeNoticeView} from '../useBridgeNoticeView';

import {
    CLOSED_STATE,
    DOCK_WINDOW,
    ONE_MISSING_CHECK_STATE,
    SCRIPT_NOTICE_VIEW,
    STATE,
    WORKING_BRIDGE_STATE,
} from './consts';

vi.mock('react-redux', () => ({useSelector: vi.fn()}));

describe('useBridgeNoticeView', () => {
    beforeAll(() => {
        vi.stubGlobal('window', DOCK_WINDOW);
    });

    afterAll(() => {
        vi.unstubAllGlobals();
    });

    it('shows the notice with the script path when the bridge did not answer', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STATE));

        expect(useBridgeNoticeView()).toEqual(SCRIPT_NOTICE_VIEW);
    });

    it('waits for a second check before showing', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(ONE_MISSING_CHECK_STATE));

        expect(useBridgeNoticeView().isShown).toBe(false);
    });

    it('stays hidden when the bridge works', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(WORKING_BRIDGE_STATE));

        expect(useBridgeNoticeView().isShown).toBe(false);
    });

    it('stays hidden while OBS is not connected', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(CLOSED_STATE));

        expect(useBridgeNoticeView().isShown).toBe(false);
    });

});
