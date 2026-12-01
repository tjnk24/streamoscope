import type {TFunction} from 'i18next';
import type {Nullable} from 'infrastructure/common';

import {OutputOriginEnum} from '__types/targets';
import {FALLBACK_TITLE_KEYS} from '__utils/consts';

export const getTargetTitle = (title: Nullable<string>, origin: OutputOriginEnum, t: TFunction) => {
    return title ?? t(FALLBACK_TITLE_KEYS[origin]);
};
