import type {Nullable} from 'infrastructure/common';

import {StatKey} from '__types/stats/statKeys';

import {HELP_SECTIONS} from '../consts';

export const getSectionKey = (statKey: Nullable<StatKey>) => {
    const section = HELP_SECTIONS.find(({stats}) => stats?.some(({key}) => key === statKey));

    return section?.key ?? HELP_SECTIONS[0].key;
};
