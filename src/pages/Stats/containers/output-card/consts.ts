import {PlatformMarkDto} from '../../types';

export const PLATFORM_MARKS: Partial<Record<string, PlatformMarkDto>> = {
    'VK Video Live': {
        emoji: '💩',
        hintKey: 'stats.crappyPlatform',
    },
};

export const MIN_DROPPED_LEVEL_DURATION_MS = 5 * 60 * 1000;
