import {Tag} from 'antd';
import {useTranslation} from 'react-i18next';

import {SOURCE_TAG_COLORS, SOURCE_TAG_KEYS} from '__utils/consts';

import {Props} from './types';

import style from './style.module.scss';

const SourceTag = ({origin}: Props) => {
    const {t} = useTranslation();

    return (
        <Tag
            className={style.tag}
            color={SOURCE_TAG_COLORS[origin] ?? undefined}
            variant="outlined"
        >
            {t(SOURCE_TAG_KEYS[origin])}
        </Tag>
    );
};

export default SourceTag;
