import type {Nullable} from 'infrastructure/common';

import {HELP_BODY_SELECTOR} from '../consts';

export const getBodyOffset = (element: Nullable<Element>) => {
    const body = element?.closest(HELP_BODY_SELECTOR);

    return element && body ? element.getBoundingClientRect().top - body.getBoundingClientRect().top : null;
};
