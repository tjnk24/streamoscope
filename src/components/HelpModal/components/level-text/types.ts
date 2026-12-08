import {ReactNode} from 'react';

import {HealthLevelEnum} from '__types/stats/views';

interface OwnProps {
    level: HealthLevelEnum;
    children: ReactNode;
}

export type Props = OwnProps;
