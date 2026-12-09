import {QuestionCircleOutlined} from '@ant-design/icons';
import {ThemeConfig} from 'antd';
import {MarkdownToJSX} from 'markdown-to-jsx/react';

import {GeneralStatKeyEnum, OutputStatKeyEnum} from '__types/stats/statKeys';
import {HealthLevelEnum} from '__types/stats/views';
import {GRAPH_SPAN_SEC} from '__utils/consts';

import {ExampleValueKindEnum} from './components/example-value/types';
import LevelText from './components/level-text';
import SourceTag from './components/source-tag';
import StatusTag from './components/status-tag';
import {HelpRatingEnum, HelpSectionDto} from './types';

import style from './style.module.scss';

const {
    Good,
    Warn,
    Bad,
} = HelpRatingEnum;

const {
    Ok,
    Warn: WarnLevel,
    Bad: BadLevel,
} = HealthLevelEnum;

const {
    Frames,
    RecentFrames,
    Congestion,
    Lag,
    Fps,
    Milliseconds,
    Percent,
} = ExampleValueKindEnum;

const {
    Status,
    Bitrate,
    Source,
    Timecode,
    Dropped,
    Recent,
    Congestion: CongestionStat,
} = OutputStatKeyEnum;

const {
    TotalBitrate,
    Fps: FpsStat,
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

export const HELP_MARKDOWN_OPTIONS: MarkdownToJSX.Options = {
    forceBlock: true,
    overrides: {
        QuestionIcon: QuestionCircleOutlined,
        StatusTag,
        SourceTag,
        LevelText,
    },
};

export const HELP_MOTION_DURATION_MS = 450;

export const HELP_COLLAPSE_THEME: ThemeConfig = {
    token: {
        motionDurationMid: `${HELP_MOTION_DURATION_MS / 1000}s`,
        motionDurationSlow: `${HELP_MOTION_DURATION_MS / 1000}s`,
    },
};

export const HELP_SECTION_SELECTOR = '.ant-collapse-item';

export const HELP_BODY_SELECTOR = `.${style.body}`;

export const HELP_TEXT_VALUES = {
    minutes: GRAPH_SPAN_SEC / 60,
};

export const HELP_SECTIONS: HelpSectionDto[] = [
    {
        key: 'overview',
        titleKey: 'help.overview.title',
        textKey: 'help.overview.text',
        noteKey: 'help.overview.note',
    },
    {
        key: 'outputCard',
        titleKey: 'help.outputCard.title',
        textKey: 'help.outputCard.text',
        stats: [
            {
                key: Status,
                titleKey: 'stats.status',
                textKey: 'help.outputCard.status',
            },
            {
                key: Bitrate,
                titleKey: 'stats.bitrate',
                textKey: 'help.outputCard.bitrate',
                noteKey: 'help.outputCard.bitrateNote',
            },
            {
                key: Source,
                titleKey: 'stats.source',
                textKey: 'help.outputCard.source',
                noteKey: 'help.outputCard.sourceNote',
            },
            {
                key: Timecode,
                titleKey: 'stats.onAir',
                textKey: 'help.outputCard.onAir',
            },
            {
                key: Dropped,
                titleKey: 'stats.dropped',
                textKey: 'help.outputCard.dropped',
                examples: [
                    {rating: Good, value: {kind: Frames, dropped: 0, total: 216000}},
                    {rating: Bad, level: BadLevel, value: {kind: Frames, dropped: 2160, total: 216000}},
                ],
            },
            {
                key: Recent,
                titleKey: 'stats.recent',
                textKey: 'help.outputCard.recent',
                examples: [
                    {rating: Good, level: Ok, value: {kind: RecentFrames, dropped: 0, total: 3600}},
                    {rating: Warn, level: WarnLevel, value: {kind: RecentFrames, dropped: 12, total: 3600}},
                    {rating: Bad, level: BadLevel, value: {kind: RecentFrames, dropped: 95, total: 3600}},
                ],
            },
            {
                key: CongestionStat,
                titleKey: 'stats.congestion',
                textKey: 'help.outputCard.congestion',
                examples: [
                    {rating: Good, value: {kind: Congestion, share: 0.02}},
                    {rating: Warn, value: {kind: Congestion, share: 0.2}},
                    {rating: Bad, value: {kind: Congestion, share: 0.6}},
                ],
            },
        ],
    },
    {
        key: 'generalCard',
        titleKey: 'help.generalCard.title',
        textKey: 'help.generalCard.text',
        noteKey: 'help.generalCard.note',
        stats: [
            {
                key: TotalBitrate,
                titleKey: 'general.totalBitrate',
                textKey: 'help.generalCard.totalBitrate',
            },
            {
                key: FpsStat,
                titleKey: 'general.fps',
                textKey: 'help.generalCard.fps',
                examples: [
                    {rating: Good, value: {kind: Fps, amount: 60}},
                    {rating: Warn, level: WarnLevel, value: {kind: Fps, amount: 56.5}},
                    {rating: Bad, level: BadLevel, value: {kind: Fps, amount: 45}},
                ],
            },
            {
                key: FrameTime,
                titleKey: 'general.frameTime',
                textKey: 'help.generalCard.frameTime',
                examples: [
                    {rating: Good, value: {kind: Milliseconds, amount: 3.2}},
                    {rating: Bad, level: BadLevel, value: {kind: Milliseconds, amount: 18.4}},
                ],
            },
            {
                key: Rendering,
                titleKey: 'general.rendering',
                textKey: 'help.generalCard.rendering',
                noteKey: 'help.generalCard.renderingNote',
                examples: [
                    {
                        rating: Good,
                        value: {
                            kind: Lag,
                            lag: {
                                skipped: 0,
                                total: 216000,
                                recentSkipped: 0,
                                recentTotal: 3600,
                            },
                        },
                    },
                    {
                        rating: Bad,
                        value: {
                            kind: Lag,
                            lag: {
                                skipped: 840,
                                total: 216000,
                                recentSkipped: 35,
                                recentTotal: 3600,
                            },
                        },
                    },
                ],
            },
            {
                key: Encoding,
                titleKey: 'general.encoding',
                textKey: 'help.generalCard.encoding',
            },
            {
                key: Cpu,
                titleKey: 'general.cpu',
                textKey: 'help.generalCard.cpu',
                examples: [
                    {rating: Good, value: {kind: Percent, amount: 35}},
                    {rating: Bad, level: BadLevel, value: {kind: Percent, amount: 97}},
                ],
            },
            {
                key: Gpu,
                titleKey: 'general.gpu',
                textKey: 'help.generalCard.gpu',
                examples: [
                    {rating: Good, value: {kind: Percent, amount: 60}},
                    {rating: Bad, level: BadLevel, value: {kind: Percent, amount: 99}},
                ],
            },
            {
                key: GpuEncoder,
                titleKey: 'general.gpuEncoder',
                textKey: 'help.generalCard.gpuEncoder',
            },
            {
                key: GpuMemory,
                titleKey: 'general.gpuMemory',
                textKey: 'help.generalCard.gpuMemory',
                noteKey: 'help.generalCard.gpuMemoryNote',
            },
            {
                key: Memory,
                titleKey: 'general.memory',
                textKey: 'help.generalCard.memory',
            },
            {
                key: SystemMemory,
                titleKey: 'general.systemMemory',
                textKey: 'help.generalCard.systemMemory',
            },
        ],
    },
    {
        key: 'colors',
        titleKey: 'help.colors.title',
        textKey: 'help.colors.text',
    },
    {
        key: 'troubleshooting',
        titleKey: 'help.troubleshooting.title',
        textKey: 'help.troubleshooting.text',
    },
    {
        key: 'usage',
        titleKey: 'help.usage.title',
        textKey: 'help.usage.text',
    },
];
