import {ReactNode} from 'react';

import {StatKey} from '__types/stats/statKeys';
import {HealthLevelEnum} from '__types/stats/views';

export type StatItemDto<ItemKey extends string = string> = {
    key: ItemKey;
    label: string;
    hint?: string;
    helpKey?: StatKey;
    level?: HealthLevelEnum;
    isBadBlinking?: boolean;
    value: ReactNode;
};

interface OwnProps {
    items: StatItemDto[];
    secondColumnStart?: number;
}

export type Props = OwnProps;
