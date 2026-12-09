import {useTranslation} from 'react-i18next';
import {useSelector} from 'react-redux';

import LagValue from '__components/LagValue';
import {StatItemDto} from '__components/StatList';
import {connectionStatusSelector} from '__selectors/connectionSelectors';
import {settingsHiddenGeneralStatsSelector} from '__selectors/settingsSelectors';
import {statsSelector} from '__selectors/statsSelectors';
import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';
import {GeneralStatKeyEnum} from '__types/stats/statKeys';
import {AdviceEnum} from '__types/stats/views';
import {formatFixed} from '__utils/format/formatFixed';
import {formatGigabytes} from '__utils/format/formatGigabytes';
import {formatMemory} from '__utils/format/formatMemory';

import AdviceHint from '../../advice-hint';
import {
    CPU_BAD_PERCENT,
    GPU_BAD_PERCENT,
    GPU_ENCODER_BAD_PERCENT,
    KILOBITS_IN_MEGABIT,
    MILLISECONDS_IN_SECOND,
    MIN_TOTAL_BITRATE_STREAMS,
    SYSTEM_MEMORY_BAD_SHARE,
} from '../consts';
import {getFpsLevel} from '../utils/getFpsLevel';
import {getLimitLevel} from '../utils/getLimitLevel';
import {getTotalBitrate} from '../utils/getTotalBitrate';

const {
    TotalBitrate,
    Fps,
    FrameTime,
    Encoding,
    Rendering,
    Cpu,
    Memory,
    Gpu,
    GpuEncoder,
    GpuMemory,
    SystemMemory,
} = GeneralStatKeyEnum;

const {Rendering: RenderingAdvice, Encoding: EncodingAdvice} = AdviceEnum;

export const useItems = (): StatItemDto<GeneralStatKeyEnum>[] => {
    const {view: {general: view, outputs}, hardware: {cpu, gpu, systemMemory}, targets} = useSelector(statsSelector);
    const hiddenGeneralStats = useSelector(settingsHiddenGeneralStatsSelector);
    const connectionStatus = useSelector(connectionStatusSelector);

    const {t} = useTranslation();

    const totalBitrate = getTotalBitrate(targets, outputs);

    const totalBitrateValue = formatFixed(totalBitrate.kbps / KILOBITS_IN_MEGABIT, 1);

    const gpuMemoryValue = gpu ? formatGigabytes(gpu.memoryInBytes) : null;

    const usedMemory = systemMemory ? formatGigabytes(systemMemory.used) : null;

    const totalMemory = systemMemory ? formatGigabytes(systemMemory.total) : null;

    const frameLength = view?.targetFps ? MILLISECONDS_IN_SECOND / view.targetFps : null;

    const items: StatItemDto<GeneralStatKeyEnum>[] = [
        ...(totalBitrate.liveCount >= MIN_TOTAL_BITRATE_STREAMS
            ? [{
                key: TotalBitrate,
                label: t('general.totalBitrate'),
                hint: t('general.hints.totalBitrate'),
                helpKey: TotalBitrate,
                value: connectionStatus === ConnectionStatusEnum.Identified
                    ? t('units.megabitsPerSecond', {value: totalBitrateValue})
                    : '—',
            }]
            : []),
        {
            key: Fps,
            label: t('general.fps'),
            level: view ? getFpsLevel(view.fps, view.targetFps) : undefined,
            value: view ? formatFixed(view.fps, 2) : '—',
        },
        {
            key: FrameTime,
            label: t('general.frameTime'),
            hint: t('general.hints.frameTime'),
            helpKey: FrameTime,
            level: view ? getLimitLevel(view.frameTime, frameLength) : undefined,
            isBadBlinking: true,
            value: view ? t('units.milliseconds', {value: formatFixed(view.frameTime, 1)}) : '—',
        },
        {
            key: Rendering,
            label: t('general.rendering'),
            hint: t('general.hints.rendering'),
            helpKey: Rendering,
            value: view
                ? (
                    <AdviceHint
                        advice={RenderingAdvice}
                        isShown={view.advices.includes(RenderingAdvice)}
                    >
                        <LagValue lag={view.rendering}/>
                    </AdviceHint>
                )
                : '—',
        },
        {
            key: Encoding,
            label: t('general.encoding'),
            hint: t('general.hints.encoding'),
            helpKey: Encoding,
            value: view
                ? (
                    <AdviceHint
                        advice={EncodingAdvice}
                        isShown={view.advices.includes(EncodingAdvice)}
                    >
                        <LagValue lag={view.encoding}/>
                    </AdviceHint>
                )
                : '—',
        },
        ...(cpu
            ? [{
                key: Cpu,
                label: t('general.cpu'),
                hint: t('general.hints.cpu'),
                helpKey: Cpu,
                level: getLimitLevel(cpu.usage, CPU_BAD_PERCENT),
                value: `${formatFixed(cpu.usage, 1)}%`,
            }]
            : []),
        ...(gpu
            ? [
                {
                    key: Gpu,
                    label: gpu.name ? t('general.gpuWithName', {name: gpu.name}) : t('general.gpu'),
                    hint: t('general.hints.gpu'),
                    helpKey: Gpu,
                    level: getLimitLevel(gpu.usage, GPU_BAD_PERCENT),
                    value: `${formatFixed(gpu.usage, 1)}%`,
                },
                {
                    key: GpuEncoder,
                    label: t('general.gpuEncoder'),
                    hint: t('general.hints.gpuEncoder'),
                    helpKey: GpuEncoder,
                    level: getLimitLevel(gpu.encoder, GPU_ENCODER_BAD_PERCENT),
                    value: `${formatFixed(gpu.encoder, 1)}%`,
                },
                {
                    key: GpuMemory,
                    label: gpu.isSharedMemory ? t('general.gpuSharedMemory') : t('general.gpuMemory'),
                    hint: gpu.isSharedMemory ? t('general.hints.gpuSharedMemory') : t('general.hints.gpuMemory'),
                    helpKey: GpuMemory,
                    value: t('units.gigabytes', {value: gpuMemoryValue}),
                },
            ]
            : []),
        {
            key: Memory,
            label: t('general.memory'),
            hint: t('general.hints.memory'),
            helpKey: Memory,
            value: view ? formatMemory(view.memoryInMb) : '—',
        },
        ...(systemMemory
            ? [{
                key: SystemMemory,
                label: t('general.systemMemory'),
                level: getLimitLevel(systemMemory.used, systemMemory.total * SYSTEM_MEMORY_BAD_SHARE),
                value: t('units.gigabytesOf', {used: usedMemory, total: totalMemory}),
            }]
            : []),
    ];

    return items.filter(({key}) => !hiddenGeneralStats.includes(key));
};
