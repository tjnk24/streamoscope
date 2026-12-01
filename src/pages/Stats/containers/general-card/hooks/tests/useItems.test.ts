import {
    createElement,
    Fragment,
    PropsWithChildren,
} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {useSelector} from 'react-redux';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {BaseStore} from '__reducers';
import {GeneralStatKeyEnum} from '__types/stats/statKeys';
import {HealthLevelEnum} from '__types/stats/views';

import type {Props as LagValueProps} from '../../../../components/lag-value/types';
import {useItems} from '../useItems';

import {
    GENERAL_VIEW,
    HIDDEN_ROWS_STATE,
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

const {Fps, Gpu} = GeneralStatKeyEnum;

vi.mock('react-redux', () => ({useSelector: vi.fn()}));

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string, values?: Record<string, string>) => values ? `${key} ${Object.values(values).join(' ')}` : key,
        i18n: {
            language: 'en',
        },
    }),
}));

vi.mock('i18next', () => ({
    default: {
        language: 'en',
    },
    t: (key: string, values?: Record<string, string>) => (values ? `${key} ${Object.values(values).join(' ')}` : key),
}));

vi.mock('../../../advice-hint', () => ({
    default: ({children}: PropsWithChildren) => children,
}));

vi.mock('../../../../components/lag-value', () => ({
    default: ({lag}: LagValueProps) => `${lag.skipped} of ${lag.total}, ${lag.recentSkipped} of ${lag.recentTotal}`,
}));

describe('useItems', () => {
    it('shows every number of the OBS card', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STATE));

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

        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(state));

        expect(useItems().find(({key}) => key === Fps)?.level).toBe(level);
    });

    it('leaves out the total upload with one stream and the computer rows without the bridge', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(ONE_STREAM_STATE));

        expect(useItems().map(({key}) => key)).toEqual(ONE_STREAM_KEYS);
    });

    it('shows dashes until OBS answers with its stats', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(WAITING_STATE));

        const items = useItems();

        const valueEntries = items.map(({key, value}) => [
            key,
            renderToStaticMarkup(createElement(Fragment, null, value)),
        ]);

        const values = Object.fromEntries(valueEntries);

        expect(values).toMatchObject(WAITING_VALUES);
    });

    it('leaves out the rows the streamer hid', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(HIDDEN_ROWS_STATE));

        expect(useItems().map(({key}) => key)).toEqual(VISIBLE_KEYS);
    });
});
