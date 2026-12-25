import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {storeState} from '__tests/mocks/reactRedux';

import {useHeaderStageView} from '../useHeaderStageView';

import {
    CONNECTING_STATE,
    MISSING_BRIDGE_STATE,
    NO_BRIDGE_DATA_STATE,
    NO_DATA_STATE,
    STATE,
    SWITCHING_COLLECTION_STATE,
} from './consts';

vi.mock('react-redux', () => import('__tests/mocks/reactRedux'));

describe('useHeaderStageView', () => {
    it('shows nothing once everything is loaded', () => {
        storeState.mockReturnValue(STATE);

        expect(useHeaderStageView().stageKey).toBeNull();
    });

    it('shows nothing while OBS is not connected', () => {
        storeState.mockReturnValue(CONNECTING_STATE);

        expect(useHeaderStageView().stageKey).toBeNull();
    });

    it('puts the scene collection switch first', () => {
        storeState.mockReturnValue(SWITCHING_COLLECTION_STATE);

        expect(useHeaderStageView().stageKey).toBe('header.switchingCollection');
    });

    it('waits for the first data before looking for the bridge', () => {
        storeState.mockReturnValue(NO_DATA_STATE);

        expect(useHeaderStageView().stageKey).toBe('header.loadingData');
    });

    it('looks for the bridge until it counts as missing', () => {
        storeState.mockReturnValue(NO_BRIDGE_DATA_STATE);

        expect(useHeaderStageView().stageKey).toBe('header.bridgeChecking');
    });

    it('stops looking once the notice is shown', () => {
        storeState.mockReturnValue(MISSING_BRIDGE_STATE);

        expect(useHeaderStageView().stageKey).toBeNull();
    });
});
