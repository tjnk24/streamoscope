import {HealthLevelEnum} from '__types/stats/views';

import {HelpStatusEnum} from './types';

const {
    Ok,
    Warn,
    Bad,
    Off,
    Reconnecting,
} = HelpStatusEnum;

export const HELP_STATUS_LEVELS: Record<HelpStatusEnum, HealthLevelEnum> = {
    [Ok]: HealthLevelEnum.Ok,
    [Warn]: HealthLevelEnum.Warn,
    [Bad]: HealthLevelEnum.Bad,
    [Off]: HealthLevelEnum.Off,
    [Reconnecting]: HealthLevelEnum.Warn,
};
