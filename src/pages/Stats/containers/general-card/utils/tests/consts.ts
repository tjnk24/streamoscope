import type {OutputViewDto} from '__types/stats/views';
import type {StreamTargetDto} from '__types/targets';
import {OFF_OUTPUT_VIEW} from '__utils/consts';

const LIVE_OUTPUT: OutputViewDto = {
    ...OFF_OUTPUT_VIEW,
    isActive: true,
    kbps: 6000,
};

export const LIVE_OUTPUTS: Record<string, OutputViewDto> = {
    main: LIVE_OUTPUT,
    'plugin:twitch': {...LIVE_OUTPUT, kbps: 3500.5},
    'plugin:goodgame': {...LIVE_OUTPUT, kbps: 2500},
};

export const OFF_AND_UNKNOWN_OUTPUTS: Record<string, OutputViewDto> = {
    main: LIVE_OUTPUT,
    'plugin:twitch': {...OFF_OUTPUT_VIEW, kbps: 3500},
};

export const LIVE_WITHOUT_BITRATE_OUTPUTS: Record<string, OutputViewDto> = {
    main: LIVE_OUTPUT,
    'plugin:twitch': {...LIVE_OUTPUT, kbps: null},
};

export const GONE_TARGET_OUTPUTS: Record<string, OutputViewDto> = {
    main: LIVE_OUTPUT,
    'plugin:old': LIVE_OUTPUT,
};

export const TARGETS: Pick<StreamTargetDto, 'key'>[] = [
    {key: 'main'},
    {key: 'plugin:twitch'},
    {key: 'plugin:goodgame'},
];
