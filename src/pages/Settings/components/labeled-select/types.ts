import type {SelectProps} from 'antd';
import type {ComponentType, HTMLAttributes} from 'react';

interface OwnProps<Value extends string> {
    icon: ComponentType<Pick<HTMLAttributes<HTMLSpanElement>, 'className'>>;
    label: string;
    value: Value;
    options: NonNullable<SelectProps<Value>['options']>;
    onChange: (value: Value) => void;
}

export type Props<Value extends string> = OwnProps<Value>;
