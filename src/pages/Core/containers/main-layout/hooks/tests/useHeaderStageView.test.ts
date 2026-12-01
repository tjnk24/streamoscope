import {useSelector} from 'react-redux';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {BaseStore} from '__reducers';

import {useHeaderStageView} from '../useHeaderStageView';

import {
    CONNECTING_STATE,
    NO_DATA_STATE,
    ONE_MISSING_CHECK_STATE,
    STATE,
    SWITCHING_COLLECTION_STATE,
    TWO_MISSING_CHECKS_STATE,
} from './consts';

vi.mock('react-redux', () => ({useSelector: vi.fn()}));

describe('useHeaderStageView', () => {
    it('shows nothing once everything is loaded', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STATE));

        expect(useHeaderStageView().stageKey).toBeNull();
    });

    it('shows nothing while OBS is not connected', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(CONNECTING_STATE));

        expect(useHeaderStageView().stageKey).toBeNull();
    });

    it('puts the scene collection switch first', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(SWITCHING_COLLECTION_STATE));

        expect(useHeaderStageView().stageKey).toBe('header.switchingCollection');
    });

    it('waits for the first data before looking for the bridge', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(NO_DATA_STATE));

        expect(useHeaderStageView().stageKey).toBe('header.loadingData');
    });

    it('looks for the bridge until the missing checks run out', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(ONE_MISSING_CHECK_STATE));

        expect(useHeaderStageView().stageKey).toBe('header.bridgeChecking');
    });

    it('stops looking once the notice is shown', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(TWO_MISSING_CHECKS_STATE));

        expect(useHeaderStageView().stageKey).toBeNull();
    });
});
