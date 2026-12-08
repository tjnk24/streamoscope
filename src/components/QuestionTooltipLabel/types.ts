import {StatKey} from '__types/stats/statKeys';

interface OwnProps {
    label: string;
    hint?: string;
    helpKey?: StatKey;
}

export type Props = OwnProps;
