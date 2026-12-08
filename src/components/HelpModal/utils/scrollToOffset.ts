import type {Nullable} from 'infrastructure/common';

import {HELP_BODY_SELECTOR} from '../consts';

import {getBodyOffset} from './getBodyOffset';

export const scrollToOffset = (element: Nullable<Element>, targetOffset: number) => {
    const body = element?.closest(HELP_BODY_SELECTOR);
    const offset = getBodyOffset(element);

    if (body && offset !== null) {
        body.scrollTop += offset - targetOffset;
    }
};
