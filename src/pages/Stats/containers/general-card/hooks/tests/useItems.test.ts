import {
    createElement,
    Fragment,
    PropsWithChildren,
} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import type {Props as LagValueProps} from '__components/LagValue/types';
import {BaseStore} from '__reducers';
import {storeState} from '__tests/mocks/reactRedux';
import {GeneralStatKeyEnum} from '__types/stats/statKeys';
import {HealthLevelEnum} from '__types/stats/views';

import {useItems} from '../useItems';

import {
    CLOSED_STATE,
    GENERAL_VIEW,
    HIDDEN_ROWS_STATE,
    LIMIT_LEVELS,
    LIMIT_STATE,
    MARKUP_TAG_PATTERN,
    OBS_CARD_VALUES,
    ONE_STREAM_KEYS,
    ONE_STREAM_STATE,
    STATE,
    VISIBLE_KEYS,
    WAITING_STATE,
    WAITING_VALUES,
} from './consts';

const {Warn, Bad} = HealthLevelEnum;

const {
    Fps,
    FrameTime,
    Gpu,
    TotalBitrate,
} = GeneralStatKeyEnum;

vi.mock('react-redux', () => import('__tests/mocks/reactRedux'));
vi.mock('react-i18next', () => import('__tests/mocks/reactI18next'));
vi.mock('i18next', () => import('__tests/mocks/i18next'));

vi.mock('../../../advice-hint', () => ({
    default: ({children}: PropsWithChildren) => children,
}));

vi.mock('__components/LagValue', () => ({
    default: ({lag}: LagValueProps) => `${lag.skipped} of ${lag.total}, ${lag.recentSkipped} of ${lag.recentTotal}`,
}));

describe('useItems', () => {
    it('shows every number of the OBS card', () => {
        storeState.mockReturnValue(STATE);

        const items = useItems();

        const valueEntries = items.map(({key, value}) => [
            key,
            renderToStaticMarkup(createElement(Fragment, null, value)).replace(MARKUP_TAG_PATTERN, ''),
        ]);

        const values = Object.fromEntries(valueEntries);

        expect(values).toEqual(OBS_CARD_VALUES);

        expect(items.find(({key}) => key === Gpu)?.label).toBe('general.gpuWithName NVIDIA GeForce RTX 4070 SUPER');
    });

    it.each([
        {fps: 60, level: undefined},
        {fps: 56, level: Warn},
        {fps: 47, level: Bad},
    ])('marks $fps FPS of 60 as $level', ({fps, level}) => {
        const state: BaseStore = {
            ...STATE,
            stats: {
                ...STATE.stats,
                view: {
                    ...STATE.stats.view,
                    general: {
                        ...GENERAL_VIEW,
                        fps,
                    },
                },
            },
        };

        storeState.mockReturnValue(state);

        expect(useItems().find(({key}) => key === Fps)?.level).toBe(level);
    });

    it.each([
        ['the usual load', STATE, {}],
        ['loads at their limits', LIMIT_STATE, LIMIT_LEVELS],
    ])('marks the rows red for %s', (_name, state, levels) => {
        storeState.mockReturnValue(state);

        const levelEntries = useItems()
            .filter(({level}) => level)
            .map(({key, level}) => [key, level]);

        expect(Object.fromEntries(levelEntries)).toEqual(levels);
    });

    it('blinks only the frame time among the red rows', () => {
        storeState.mockReturnValue(LIMIT_STATE);

        const blinkingKeys = useItems()
            .filter(({isBadBlinking}) => isBadBlinking)
            .map(({key}) => key);

        expect(blinkingKeys).toEqual([FrameTime]);
    });

    it('leaves out the total upload with one stream and the computer rows without the bridge', () => {
        storeState.mockReturnValue(ONE_STREAM_STATE);

        expect(useItems().map(({key}) => key)).toEqual(ONE_STREAM_KEYS);
    });

    it('shows dashes until OBS answers with its stats', () => {
        storeState.mockReturnValue(WAITING_STATE);

        const items = useItems();

        const valueEntries = items.map(({key, value}) => [
            key,
            renderToStaticMarkup(createElement(Fragment, null, value)),
        ]);

        const values = Object.fromEntries(valueEntries);

        expect(values).toMatchObject(WAITING_VALUES);
    });

    it('shows a dash for the total upload while OBS is out of reach', () => {
        storeState.mockReturnValue(CLOSED_STATE);

        expect(useItems().find(({key}) => key === TotalBitrate)?.value).toBe('—');
    });

    it('leaves out the rows the streamer hid', () => {
        storeState.mockReturnValue(HIDDEN_ROWS_STATE);

        expect(useItems().map(({key}) => key)).toEqual(VISIBLE_KEYS);
    });
});
