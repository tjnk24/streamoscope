import {t} from 'i18next';

import {OutputOriginEnum, StreamTargetDto} from '__types/targets';
import {SOURCE_TAG_COLORS, SOURCE_TAG_KEYS} from '__utils/consts';

import {TargetSourceDto} from '../types';

const {Main, Plugin} = OutputOriginEnum;

export const getTargetSource = ({origin, pluginName, outputName}: StreamTargetDto): TargetSourceDto => {
    if (origin === Main) {
        return {
            text: t(SOURCE_TAG_KEYS[Main]),
            hint: t('stats.mainTagHint'),
            color: SOURCE_TAG_COLORS[Main],
        };
    }

    return {
        text: pluginName ?? t(SOURCE_TAG_KEYS[Plugin]),
        hint: t('stats.pluginTagHint', {name: outputName}),
        color: SOURCE_TAG_COLORS[Plugin],
    };
};
