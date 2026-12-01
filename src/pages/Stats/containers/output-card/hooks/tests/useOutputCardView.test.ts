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
import {OutputStatKeyEnum} from '__types/stats/statKeys';

import type {Props as CongestionProgressProps} from '../../../../components/congestion-progress/types';
import {useOutputCardView} from '../useOutputCardView';

import {
    FIRST_SAMPLE_STATE,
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

const {Source, Timecode, Recent, Congestion} = OutputStatKeyEnum;

vi.mock('react-redux', () => ({useSelector: vi.fn()}));

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => key,
        i18n: {
            language: 'en',
        },
    }),
}));

vi.mock('i18next', () => ({
    default: {
        language: 'en',
    },
    t: (key: string) => key,
}));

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

vi.mock('../../../../components/congestion-progress', () => ({
    default: ({value}: CongestionProgressProps) => `congestion ${value}`,
}));

describe('useOutputCardView', () => {
    it('shows the bitrate, time on air, dropped frames, recent drops and congestion of a live output', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STATE));

        const view = useOutputCardView(MAIN_TARGET);

        const valueEntries = view.items.map(({key, value}) => [
            key,
            renderToStaticMarkup(createElement(Fragment, null, value)).replace(MARKUP_TAG_PATTERN, ''),
        ]);

        const values = Object.fromEntries(valueEntries);

        expect(view).toMatchObject(LIVE_CARD_VIEW);

        expect(values).toEqual(LIVE_VALUES);
    });

    it('shows a plain zero when nothing dropped in the last minute', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(NO_RECENT_DROPS_STATE));

        const view = useOutputCardView(MAIN_TARGET);
        const recentItem = view.items.find(({key}) => key === Recent);

        expect(renderToStaticMarkup(createElement(Fragment, null, recentItem?.value))).toBe('0');
        expect(view.statusKey).toBe('stats.statuses.ok');
    });

    it('shows the bitrate as loading until the second sample', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(FIRST_SAMPLE_STATE));

        const view = useOutputCardView(MAIN_TARGET);

        expect(view).toMatchObject({bitrate: '—', isBitrateLoading: true});
    });

    it('says reconnecting in the warning colour while the output reconnects', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(RECONNECTING_STATE));

        const view = useOutputCardView(MAIN_TARGET);

        expect(view).toMatchObject(RECONNECTING_VIEW);
    });

    it('shows only the source of a plugin stream before its first stream', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STATE));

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
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(HIDDEN_ROWS_STATE));

        const view = useOutputCardView(MAIN_TARGET);

        expect(view.items.map(({key}) => key)).toEqual([Source, Timecode, Recent, Congestion]);

        expect(view).toMatchObject(HIDDEN_ROWS_VIEW);
    });

    it('drops the drag handle when the only other card is hidden', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(HIDDEN_CARD_STATE));

        const view = useOutputCardView(MAIN_TARGET);

        expect(view.hasDragHandle).toBe(false);
    });

    it('remembers the platform and stream title of the card it hides', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STATE));

        const view = useOutputCardView(PLUGIN_TARGET);

        expect(view.hasDragHandle).toBe(true);

        expect(view.hiddenCard).toEqual(REMEMBERED_HIDDEN_CARD);
    });
});
