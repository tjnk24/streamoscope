import {Tag, theme} from 'antd';
import {useTranslation} from 'react-i18next';
import {useSelector} from 'react-redux';

import CongestionProgress from '__components/CongestionProgress';
import {StatItemDto} from '__components/StatList';
import {connectionStatusSelector} from '__selectors/connectionSelectors';
import {settingsSelector} from '__selectors/settingsSelectors';
import {statsSelector} from '__selectors/statsSelectors';
import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';
import {OutputStatKeyEnum} from '__types/stats/statKeys';
import {AdviceEnum, HealthLevelEnum} from '__types/stats/views';
import {StreamTargetDto} from '__types/targets';
import {ensureContrast} from '__utils/appearance/colors/ensureContrast';
import {
    BAD_DROP_SHARE,
    GRAPHIC_MIN_CONTRAST,
    HEALTH_TAGS,
    OFF_OUTPUT_VIEW,
} from '__utils/consts';
import {formatNumber} from '__utils/format/formatNumber';
import {formatPercent} from '__utils/format/formatPercent';
import {formatTimecode} from '__utils/format/formatTimecode';
import {getTargetTitle} from '__utils/targets/getTargetTitle';
import {resolveTargetPlatform} from '__utils/targets/resolveTargetPlatform';

import {getVisibleTargets} from '../../../utils/getVisibleTargets';
import AdviceHint from '../../advice-hint';
import {MIN_DROPPED_LEVEL_DURATION_MS, PLATFORM_MARKS} from '../consts';
import style from '../style.module.scss';
import {OutputCardViewDto} from '../types';
import {getTargetSource} from '../utils/getTargetSource';

const {
    Off,
    Warn,
    Bad,
} = HealthLevelEnum;

const {
    Reconnecting,
    DroppedFrames,
    Congestion: CongestionAdvice,
} = AdviceEnum;

const {
    Status,
    Bitrate,
    Source,
    Timecode,
    Dropped,
    Recent,
    Congestion,
} = OutputStatKeyEnum;

export const useOutputCardView = (target: StreamTargetDto): OutputCardViewDto => {
    const {view: {outputs, now}, targets} = useSelector(statsSelector);
    const {hiddenOutputStats, cardPlatforms, hiddenCards} = useSelector(settingsSelector);
    const connectionStatus = useSelector(connectionStatusSelector);

    const {t} = useTranslation();

    const {token} = theme.useToken();

    const {origin, targetTitle, notes} = target;

    const {title, color, choices, selected} = resolveTargetPlatform(target, cardPlatforms);

    const {
        isActive,
        isReconnecting,
        level,
        kbps,
        timecode,
        durationMs,
        dropped,
        total,
        recentDropped,
        recentTotal,
        congestion,
        graph,
        advices,
    } = outputs[target.key] || OFF_OUTPUT_VIEW;

    const platformTitle = getTargetTitle(title, origin, t);

    const shownTargetTitle = targetTitle && targetTitle.toLowerCase() !== platformTitle.toLowerCase()
        ? targetTitle
        : null;

    const isWaitingForStream = !isActive && !isReconnecting;

    const isConnected = connectionStatus === ConnectionStatusEnum.Identified;

    const isLive = isActive && isConnected;

    const valueLevel = isLive ? undefined : Off;

    const isDroppedBad = durationMs >= MIN_DROPPED_LEVEL_DURATION_MS && total > 0 && dropped / total >= BAD_DROP_SHARE;

    const droppedLevel = isLive && isDroppedBad ? Bad : valueLevel;

    const source = getTargetSource(target);

    const recentValue = recentDropped > 0
        ? `${formatNumber(recentDropped)} (${formatPercent(recentDropped, recentTotal)})`
        : '0';

    const items: StatItemDto<OutputStatKeyEnum>[] = [
        {
            key: Source,
            label: t('stats.source'),
            hint: source.hint,
            helpKey: Source,
            value: (
                <Tag
                    className={style.sourceTag}
                    color={source.color ?? undefined}
                    variant="outlined"
                >
                    {source.text}
                </Tag>
            ),
        },
        {
            key: Timecode,
            label: t('stats.onAir'),
            level: valueLevel,
            value: isLive ? formatTimecode(timecode) : '—',
        },
        {
            key: Dropped,
            label: t('stats.dropped'),
            hint: t('stats.hints.dropped'),
            helpKey: Dropped,
            level: droppedLevel,
            value: isLive ? `${formatNumber(dropped)} (${formatPercent(dropped, total)})` : '—',
        },
        {
            key: Recent,
            label: t('stats.recent'),
            hint: t('stats.hints.recent'),
            helpKey: Recent,
            level: isLive ? level : Off,
            value: isLive
                ? (
                    <AdviceHint
                        advice={DroppedFrames}
                        isShown={advices.includes(DroppedFrames)}
                    >
                        {recentValue}
                    </AdviceHint>
                )
                : '—',
        },
        {
            key: Congestion,
            label: t('stats.congestion'),
            hint: t('stats.hints.congestion'),
            helpKey: Congestion,
            level: valueLevel,
            value: isLive
                ? (
                    <span className={style.congestionValue}>
                        <AdviceHint
                            advice={CongestionAdvice}
                            isShown={advices.includes(CongestionAdvice)}
                        >
                            <CongestionProgress value={congestion}/>
                        </AdviceHint>
                    </span>
                )
                : '—',
        },
    ];

    const shownItems = items.filter(({key}) => !hiddenOutputStats.includes(key));

    const visibleItems = isWaitingForStream ? shownItems.filter(({key}) => key === Source) : shownItems;

    return {
        title: platformTitle,
        targetTitle: shownTargetTitle,
        color: ensureContrast(color, token.colorBgContainer, GRAPHIC_MIN_CONTRAST),
        platformChoices: choices,
        selectedPlatform: selected,
        notes,
        hasReconnectAdvice: advices.includes(Reconnecting),
        hasDragHandle: getVisibleTargets(targets, hiddenCards).length > 1,
        hiddenCard: {
            key: target.key,
            title,
            targetTitle: shownTargetTitle,
            origin,
        },
        platformMark: PLATFORM_MARKS[platformTitle] ?? null,
        healthTag: HEALTH_TAGS[isReconnecting ? Warn : level],
        isStatusShown: !hiddenOutputStats.includes(Status) && isConnected,
        statusKey: isReconnecting ? 'stats.statuses.reconnecting' : `stats.statuses.${level}`,
        isActive: isLive,
        isWaitingForStream,
        isBitrateShown: !hiddenOutputStats.includes(Bitrate),
        bitrate: isLive && kbps !== null ? Math.round(kbps) : '—',
        isBitrateLoading: isLive && kbps === null,
        graph,
        now,
        items: visibleItems,
    };
};
