import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {storeState} from '__tests/mocks/reactRedux';

import {useConnectionAlertView} from '../useConnectionAlertView';

import {
    CONNECTING_ALERT,
    CONNECTING_STATE,
    NOW,
    RETRYING_STATE,
    STATE,
} from './consts';

vi.mock('react', () => ({
    useState: (initial: () => number) => [initial(), vi.fn()],
    useEffect: vi.fn(),
}));
vi.mock('react-redux', () => import('__tests/mocks/reactRedux'));
vi.mock('react-i18next', () => import('__tests/mocks/reactI18next'));

describe('useConnectionAlertView', () => {
    beforeAll(() => {
        vi.setSystemTime(NOW);
        vi.stubGlobal('window', {});
    });

    afterAll(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('counts the seconds down to the next attempt', () => {
        storeState.mockReturnValue(STATE);

        expect(useConnectionAlertView().title).toBe('connection.closed 4455 connection.retryIn 3');
    });

    it('says it is retrying once the attempt is running', () => {
        storeState.mockReturnValue(RETRYING_STATE);

        expect(useConnectionAlertView().title).toBe('connection.closed 4455 connection.retrying');
    });

    it('shows the connecting text before the first failure', () => {
        storeState.mockReturnValue(CONNECTING_STATE);

        expect(useConnectionAlertView()).toEqual(CONNECTING_ALERT);
    });
});
