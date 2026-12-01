import type {MessageArgsProps} from 'antd';
import type {Nullable} from 'infrastructure/common';

export type ActionToastOptionsDto = {
    key: string;
    type: MessageArgsProps['type'];
    duration: number;
};

export type ActionToastDto = {
    text: string;
    actionLabel: string;
    onAction: () => void;
    closeLabel: Nullable<string>;
};
