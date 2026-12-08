import {t} from 'i18next';

import {formatFixed} from './formatFixed';
import {formatNumber} from './formatNumber';

export const formatMemory = (megabytes: number) => {
    if (megabytes >= 1024) {
        const value = formatFixed(megabytes / 1024, 1);

        return t('units.gigabytes', {value});
    }

    const value = formatNumber(Math.round(megabytes));

    return t('units.megabytes', {value});
};
