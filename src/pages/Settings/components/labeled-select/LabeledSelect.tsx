import {
    Form,
    Select,
    Typography,
} from 'antd';
import {useId} from 'react';

import {Props} from './types';

import style from './style.module.scss';

const LabeledSelect = <Value extends string>({
    icon: Icon,
    label,
    value,
    options,
    onChange,
}: Props<Value>) => {
    const selectId = useId();

    return (
        <Form.Item
            className={style.item}
            layout="vertical"
            htmlFor={selectId}
            label={(
                <Typography.Text>
                    <Icon className={style.labelIcon}/>

                    {label}
                </Typography.Text>
            )}
        >
            <Select<Value>
                id={selectId}
                value={value}
                options={options}
                onChange={onChange}
            />
        </Form.Item>
    );
};

export default LabeledSelect;
