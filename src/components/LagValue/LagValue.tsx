import {useTranslation} from 'react-i18next';

import {ADVICE_LAG_SHARE} from '__utils/consts';
import {formatNumber} from '__utils/format/formatNumber';
import {formatPercent} from '__utils/format/formatPercent';

import {Props} from './types';

import style from './style.module.scss';

const LagValue = ({lag}: Props) => {
    const {t} = useTranslation();

    const {
        skipped,
        total,
        recentSkipped,
        recentTotal,
    } = lag;

    const isRecentBad = recentTotal > 0 && recentSkipped / recentTotal >= ADVICE_LAG_SHARE;

    return (
        <>
            {`${formatNumber(skipped)} (${formatPercent(skipped, total)})`}

            {recentSkipped > 0 && (
                <span className={isRecentBad ? style.recentLagBad : style.recentLag}>
                    {t('general.recentLag', {count: formatNumber(recentSkipped)})}
                </span>
            )}
        </>
    );
};

export default LagValue;
