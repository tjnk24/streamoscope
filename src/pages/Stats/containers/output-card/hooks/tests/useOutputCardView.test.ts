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

import type {Props as CongestionProgressProps} from '__components/CongestionProgress/types';
import {storeState} from '__tests/mocks/reactRedux';
import {OutputStatKeyEnum} from '__types/stats/statKeys';
import {HealthLevelEnum} from '__types/stats/views';

import {useOutputCardView} from '../useOutputCardView';

import {
    CLOSED_CARD_VIEW,
    CLOSED_STATE,
    CLOSED_VALUES,
    EARLY_HEAVY_DROPS_STATE,
    FIRST_SAMPLE_STATE,
    HEAVY_DROPS_STATE,
    HIDDEN_CARD_STATE,
    HIDDEN_ROWS_STATE,
    HIDDEN_ROWS_VIEW,
    LIVE_CARD_VIEW,
    LIVE_VALUES,
    MAIN_TARGET,
    MARKUP_TAG_PATTERN,
    NO_RECENT_DROPS_STATE,
    PLUGIN_TARGET,
    RECONNECTING_STATE,
    RECONNECTING_VIEW,
    REMEMBERED_HIDDEN_CARD,
    STATE,
    WAITING_PLUGIN_VIEW,
} from './consts';

const {
    Source,
    Timecode,
    Dropped,
    Recent,
    Congestion,
} = OutputStatKeyEnum;

vi.mock('react-redux', () => import('__tests/mocks/reactRedux'));
vi.mock('react-i18next', () => import('__tests/mocks/reactI18next'));
vi.mock('i18next', () => import('__tests/mocks/i18next'));

vi.mock('antd', () => ({
    Tag: ({children}: PropsWithChildren) => children,
    theme: {
        useToken: () => ({
            token: {
                colorBgContainer: '#1f1f1f',
            },
        }),
    },
}));

vi.mock('../../../advice-hint', () => ({
    default: ({children}: PropsWithChildren) => children,
}));

vi.mock('__components/CongestionProgress', () => ({
    default: ({value}: CongestionProgressProps) => `congestion ${value}`,
}));

describe('useOutputCardView', () => {
    it('shows the bitrate, time on air, dropped frames, recent drops and congestion of a live output', () => {
        storeState.mockReturnValue(STATE);

        const view = useOutputCardView(MAIN_TARGET);

        const valueEntries = view.items.map(({key, value}) => [
            key,
            renderToStaticMarkup(createElement(Fragment, null, value)).replace(MARKUP_TAG_PATTERN, ''),
        ]);

        const values = Object.fromEntries(valueEntries);

        expect(view).toMatchObject(LIVE_CARD_VIEW);

        expect(values).toEqual(LIVE_VALUES);
    });

    it('keeps the graph of a live output but shows dashes while OBS is out of reach', () => {
        storeState.mockReturnValue(CLOSED_STATE);

        const view = useOutputCardView(MAIN_TARGET);

        const valueEntries = view.items.map(({key, value}) => [
            key,
            renderToStaticMarkup(createElement(Fragment, null, value)).replace(MARKUP_TAG_PATTERN, ''),
        ]);

        const values = Object.fromEntries(valueEntries);

        expect(view).toMatchObject(CLOSED_CARD_VIEW);

        expect(values).toEqual(CLOSED_VALUES);
    });

    it('shows a plain zero when nothing dropped in the last minute', () => {
        storeState.mockReturnValue(NO_RECENT_DROPS_STATE);

        const view = useOutputCardView(MAIN_TARGET);
        const recentItem = view.items.find(({key}) => key === Recent);

        expect(renderToStaticMarkup(createElement(Fragment, null, recentItem?.value))).toBe('0');
        expect(view.statusKey).toBe('stats.statuses.ok');
    });

    it.each([
        ['under 1% of all frames', STATE, undefined],
        ['1% of all frames or more in the first 5 minutes', EARLY_HEAVY_DROPS_STATE, undefined],
        ['1% of all frames or more after 5 minutes', HEAVY_DROPS_STATE, HealthLevelEnum.Bad],
    ])('colours the dropped frames of the whole stream %s', (_name, state, level) => {
        storeState.mockReturnValue(state);

        const view = useOutputCardView(MAIN_TARGET);

        expect(view.items.find(({key}) => key === Dropped)?.level).toBe(level);
    });

    it('shows the bitrate as loading until the second sample', () => {
        storeState.mockReturnValue(FIRST_SAMPLE_STATE);

        const view = useOutputCardView(MAIN_TARGET);

        expect(view).toMatchObject({bitrate: '—', isBitrateLoading: true});
    });

    it('says reconnecting in the warning colour while the output reconnects', () => {
        storeState.mockReturnValue(RECONNECTING_STATE);

        const view = useOutputCardView(MAIN_TARGET);

        expect(view).toMatchObject(RECONNECTING_VIEW);
    });

    it('shows only the source of a plugin stream before its first stream', () => {
        storeState.mockReturnValue(STATE);

        const view = useOutputCardView(PLUGIN_TARGET);

        const valueEntries = view.items.map(({key, value}) => [
            key,
            renderToStaticMarkup(createElement(Fragment, null, value)).replace(MARKUP_TAG_PATTERN, ''),
        ]);

        const values = Object.fromEntries(valueEntries);

        expect(view).toMatchObject(WAITING_PLUGIN_VIEW);

        expect(values).toEqual({[Source]: 'multi-rtmp'});
    });

    it('leaves out the rows and the status the streamer hid', () => {
        storeState.mockReturnValue(HIDDEN_ROWS_STATE);

        const view = useOutputCardView(MAIN_TARGET);

        expect(view.items.map(({key}) => key)).toEqual([Source, Timecode, Recent, Congestion]);

        expect(view).toMatchObject(HIDDEN_ROWS_VIEW);
    });

    it('drops the drag handle when the only other card is hidden', () => {
        storeState.mockReturnValue(HIDDEN_CARD_STATE);

        const view = useOutputCardView(MAIN_TARGET);

        expect(view.hasDragHandle).toBe(false);
    });

    it('remembers the platform and stream title of the card it hides', () => {
        storeState.mockReturnValue(STATE);

        const view = useOutputCardView(PLUGIN_TARGET);

        expect(view.hasDragHandle).toBe(true);

        expect(view.hiddenCard).toEqual(REMEMBERED_HIDDEN_CARD);
    });
});
