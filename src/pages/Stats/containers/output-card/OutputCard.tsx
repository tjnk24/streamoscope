import {
    Alert,
    Card,
    Empty,
    Flex,
    Statistic,
    Tag,
} from 'antd';
import cn from 'classnames';
import isNumber from 'lodash/isNumber';
import {memo, useCallback} from 'react';
import {useTranslation} from 'react-i18next';

import {commonActions} from '__actions';
import QuestionTooltipLabel from '__components/QuestionTooltipLabel';
import StatList from '__components/StatList';
import {CardPlatformChoiceDto} from '__types/app/settings';
import {OutputStatKeyEnum} from '__types/stats/statKeys';
import {AdviceEnum} from '__types/stats/views';
import {GRAPH_SPAN_SEC} from '__utils/consts';
import {formatNumber} from '__utils/format/formatNumber';

import BitrateGraph from '../../components/bitrate-graph';
import CardHeading from '../../components/card-heading';
import CloseCardButton from '../../components/close-card-button';
import {useHiddenCardToast} from '../../hooks/useHiddenCardToast';
import AdviceHint from '../advice-hint';

import {useOutputCardView} from './hooks/useOutputCardView';
import {Props} from './types';

import style from './style.module.scss';

const OutputCard = ({target, isDragging, listeners, setActivatorNodeRef}: Props) => {
    const {t} = useTranslation();

    const {
        title,
        targetTitle,
        color,
        platformChoices,
        selectedPlatform,
        notes,
        hasReconnectAdvice,
        hasDragHandle,
        hiddenCard,
        platformMark,
        isStatusShown,
        healthTag,
        statusKey,
        isActive,
        isWaitingForStream,
        isBitrateShown,
        bitrate,
        isBitrateLoading,
        graph,
        now,
        items,
    } = useOutputCardView(target);

    const showHiddenCardToast = useHiddenCardToast();

    const {key: cardKey, keyId} = target;

    const bitrateUnit = (
        <QuestionTooltipLabel
            label={t('stats.bitrateUnit')}
            hint={t('stats.hints.bitrate', {minutes: GRAPH_SPAN_SEC / 60})}
            helpKey={OutputStatKeyEnum.Bitrate}
        />
    );

    const handlePlatformChange = useCallback((platform: string) => {
        const cardPlatform: CardPlatformChoiceDto = {
            cardKey,
            platform,
            keyId,
        };

        commonActions.settings.setCardPlatform(cardPlatform);
    }, [cardKey, keyId]);

    const onHide = () => {
        commonActions.settings.hideCard(hiddenCard);

        showHiddenCardToast(() => commonActions.settings.showCard(cardKey));
    };

    return (
        <Card
            data-testid="output-card"
            size="small"
            classNames={{
                root: cn(style.card, {[style.dragging]: isDragging}),
                header: style.header,
                extra: style.extra,
                body: style.body,
            }}
            title={(
                <CardHeading
                    title={title}
                    targetTitle={targetTitle}
                    color={color}
                    platformChoices={platformChoices}
                    selectedPlatform={selectedPlatform}
                    onPlatformChange={handlePlatformChange}
                    platformMark={platformMark}
                    hasDragHandle={hasDragHandle}
                    isDragging={isDragging}
                    listeners={listeners}
                    setActivatorNodeRef={setActivatorNodeRef}
                />
            )}
            extra={(
                <Flex align="center">
                    <AdviceHint
                        advice={AdviceEnum.Reconnecting}
                        isShown={hasReconnectAdvice}
                        isHighlighted={false}
                    >
                        {isStatusShown && (
                            <Tag
                                color={healthTag.color}
                                variant={healthTag.variant}
                            >
                                {t(statusKey)}
                            </Tag>
                        )}
                    </AdviceHint>

                    <CloseCardButton onClose={onHide}/>
                </Flex>
            )}
        >
            {isWaitingForStream && (
                <Empty
                    className={style.empty}
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={t('stats.waitingForStream')}
                />
            )}

            {!isWaitingForStream && isBitrateShown && (
                <Flex
                    className={style.bitrateRow}
                    align="center"
                    gap="middle"
                >
                    <Statistic
                        value={bitrate}
                        loading={isBitrateLoading}
                        formatter={value => (isNumber(value) ? formatNumber(value) : value)}
                        suffix={bitrateUnit}
                        classNames={{
                            root: style.bitrate,
                            content: cn(style.bitrateValue, {[style.inactiveBitrate]: !isActive}),
                            suffix: style.bitrateUnit,
                        }}
                    />

                    <BitrateGraph
                        points={graph}
                        now={now}
                        color={color}
                        isActive={isActive}
                    />
                </Flex>
            )}

            {items.length > 0 && <StatList items={items}/>}

            {notes.map(({textKey, values, type}) => (
                <Alert
                    key={textKey}
                    className={style.note}
                    type={type}
                    title={t(textKey, values)}
                />
            ))}
        </Card>
    );
};

export default memo(OutputCard);
