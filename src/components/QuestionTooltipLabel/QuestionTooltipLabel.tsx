import {QuestionCircleOutlined} from '@ant-design/icons';
import {
    Flex,
    Tooltip,
    Typography,
} from 'antd';
import {memo, useState} from 'react';
import {useTranslation} from 'react-i18next';

import {commonActions} from '__actions';
import EnhancedText from '__components/EnhancedText';
import {HelpModalReducer} from '__reducers/helpModalReducer';

import {Props} from './types';

import style from './style.module.scss';

const QuestionTooltipLabel = ({label, hint, helpKey}: Props) => {
    const [isTooltipOpen, setIsTooltipOpen] = useState(false);

    const {t} = useTranslation();

    const onMore = () => {
        const helpModal: HelpModalReducer = {
            isVisible: true,
            statKey: helpKey ?? null,
        };

        setIsTooltipOpen(false);
        commonActions.helpModal.setData(helpModal);
    };

    const tooltipTitle = helpKey
        ? (
            <>
                {`${hint} `}

                <Typography.Link
                    className={style.more}
                    onClick={onMore}
                >
                    {t('help.more')}
                </Typography.Link>
            </>
        )
        : hint;

    return (
        <Flex
            className={style.label}
            align="center"
            gap={4}
        >
            <EnhancedText className={style.labelText}>
                {label}
            </EnhancedText>

            {hint && (
                <Tooltip
                    classNames={{root: style.tooltip}}
                    open={isTooltipOpen}
                    title={tooltipTitle}
                    onOpenChange={setIsTooltipOpen}
                >
                    <QuestionCircleOutlined/>
                </Tooltip>
            )}
        </Flex>
    );
};

export default memo(QuestionTooltipLabel);
