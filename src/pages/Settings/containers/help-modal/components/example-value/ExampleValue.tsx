import {useTranslation} from 'react-i18next';

import CongestionProgress from '__components/CongestionProgress';
import LagValue from '__components/LagValue';
import {formatFixed} from '__utils/format/formatFixed';
import {formatNumber} from '__utils/format/formatNumber';
import {formatPercent} from '__utils/format/formatPercent';

import {ExampleValueKindEnum, Props} from './types';

const {
    Frames,
    RecentFrames,
    Congestion,
    Lag,
    Fps,
    Milliseconds,
    Percent,
} = ExampleValueKindEnum;

const ExampleValue = ({value}: Props) => {
    const {t} = useTranslation();

    switch (value.kind) {
        case Frames:
            return `${formatNumber(value.dropped)} (${formatPercent(value.dropped, value.total)})`;
        case RecentFrames:
            return value.dropped > 0
                ? `${formatNumber(value.dropped)} (${formatPercent(value.dropped, value.total)})`
                : '0';
        case Congestion:
            return <CongestionProgress value={value.share}/>;
        case Lag:
            return <LagValue lag={value.lag}/>;
        case Fps:
            return formatFixed(value.amount, 2);
        case Milliseconds:
            return t('units.milliseconds', {value: formatFixed(value.amount, 1)});
        case Percent:
            return `${formatFixed(value.amount, 1)}%`;
    }
};

export default ExampleValue;
