import {Tag} from 'antd';
import {useTranslation} from 'react-i18next';

import {HEALTH_TAGS} from '__utils/consts';

import {HELP_STATUS_LEVELS} from './consts';
import {Props} from './types';

import style from './style.module.scss';

const StatusTag = ({status}: Props) => {
    const {t} = useTranslation();

    const {color, variant} = HEALTH_TAGS[HELP_STATUS_LEVELS[status]];

    return (
        <Tag
            className={style.tag}
            color={color}
            variant={variant}
        >
            {t(`stats.statuses.${status}`)}
        </Tag>
    );
};

export default StatusTag;
