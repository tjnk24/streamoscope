import {BaseStore} from '__reducers';
import {
    BridgeUpdateStateDto,
    UpdateStageEnum,
    UpdateStatusDto,
} from '__types/update/bridgeUpdate';
import {CompatibilityProblemEnum} from '__types/update/compatibility';
import type {CompatibilityResultDto} from '__types/update/compatibility';
import type {UpdateRequestDto} from '__types/update/install';
import {ReleaseDto} from '__types/update/release';
import {UpdateCheckStatusEnum} from '__types/update/UpdateCheckStatusEnum';

import type {UpdateSettingsViewDto} from '../../types';

const {Done, Failed} = UpdateStageEnum;

export const NOW = 1_800_000_000_000;

export const CURRENT_VERSION = '0.1.0';

const RELEASE: ReleaseDto = {
    version: '0.2.0',
    url: 'https://github.com/tjnk24/streamoscope/releases/tag/v0.2.0',
    notes: '',
    publishedAt: null,
    compatibility: null,
};

export const RUNNING_STATUS: UpdateStatusDto = {
    version: '0.2.0',
    stage: UpdateStageEnum.Downloading,
    percent: 42,
    error: null,
    updated: NOW / 1000,
};

export const BRIDGE: BridgeUpdateStateDto = {
    isAvailable: true,
    bridgeVersion: 4,
    status: null,
    rolledBackVersion: null,
    stubVersion: null,
};

export const STATE = {
    update: {
        checkStatus: UpdateCheckStatusEnum.Available,
        latest: RELEASE,
        bridge: null,
        request: null,
    },
    settings: {
        lastUpdateCheckAt: NOW - 60_000,
        isAutoUpdateEnabled: true,
    },
} as unknown as BaseStore;

export const NO_UPDATER_VIEW: Partial<UpdateSettingsViewDto> = {
    isUpdateShown: true,
    isManual: true,
    notes: ['update.noUpdater'],
};

export const UNFIT_COMPATIBILITY: CompatibilityResultDto = {
    problems: [CompatibilityProblemEnum.ObsTooOld],
    warnings: [],
};

export const UNFIT_RELEASE_VIEW: Partial<UpdateSettingsViewDto> = {
    isManual: true,
    notes: ['update.problems.obsTooOld'],
};

export const PREPARING_VIEW: Partial<UpdateSettingsViewDto> = {
    statusText: 'update.stages.preparing',
    isStatusRunning: true,
    isUpdateShown: false,
};

export const RUNNING_STAGE_VIEW: Partial<UpdateSettingsViewDto> = {
    statusText: 'update.stages.downloading',
    isStatusRunning: true,
    isUpdateShown: false,
};

const NEW_ATTEMPT_REQUEST: UpdateRequestDto = {
    version: RELEASE.version,
    requestedAt: NOW - 1000,
};

export const NEW_ATTEMPT_VIEW: Partial<UpdateSettingsViewDto> = {
    statusText: 'update.stages.downloading',
    errorText: null,
};

export const LATEST_VERSION_VIEW: Partial<UpdateSettingsViewDto> = {
    checkText: 'settings.upToDate',
    isUpdateShown: false,
};

export const FAILED_CHECK_VIEW: Partial<UpdateSettingsViewDto> = {
    checkText: 'settings.checkFailed',
    isCheckFailed: true,
};

export const NEWER_VERSION_VIEW: UpdateSettingsViewDto = {
    lastCheckText: 'settings.lastCheck',
    checkText: 'settings.updateAvailable',
    isCheckFailed: false,
    statusText: null,
    isStatusRunning: false,
    errorText: null,
    notes: [],
    isUpdateShown: true,
    isManual: false,
    updateText: 'update.install',
    latestReleaseUrl: RELEASE.url,
    isAutoUpdateEnabled: true,
    isInstallerNeeded: false,
    installerUrl: 'https://github.com/tjnk24/streamoscope/releases/latest',
};

export const NO_RESPONSE_VIEW: Partial<UpdateSettingsViewDto> = {
    statusText: null,
    errorText: 'update.errors.noResponse',
    isUpdateShown: true,
    updateText: 'update.retry',
};

export const STAGED_VIEW: Partial<UpdateSettingsViewDto> = {
    statusText: 'settings.updateStaged',
    isStatusRunning: false,
    checkText: null,
    isUpdateShown: false,
};

export const FAILED_UPDATE_VIEW: Partial<UpdateSettingsViewDto> = {
    statusText: null,
    errorText: 'update.errors.signature',
    isUpdateShown: true,
    updateText: 'update.retry',
};

export const ROLLED_BACK_VIEW: Partial<UpdateSettingsViewDto> = {
    statusText: null,
    errorText: 'update.errors.rolledBack',
    isUpdateShown: true,
    updateText: 'update.retry',
};

export const JUST_REQUESTED_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        request: {
            version: RELEASE.version,
            requestedAt: NOW - 1000,
        },
    },
};

export const UNANSWERED_REQUEST_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        request: {
            version: RELEASE.version,
            requestedAt: NOW - 31_000,
        },
    },
};

export const RUNNING_UPDATE_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridge: {
            ...BRIDGE,
            status: RUNNING_STATUS,
        },
    },
};

const STALE_RUNNING_STATUS: UpdateStatusDto = {
    ...RUNNING_STATUS,
    updated: (NOW / 1000) - 600,
};

const DONE_STATUS: UpdateStatusDto = {
    ...RUNNING_STATUS,
    stage: Done,
    percent: 100,
};

const FAILED_SIGNATURE_STATUS: UpdateStatusDto = {
    ...RUNNING_STATUS,
    stage: Failed,
    error: 'signature',
};

export const NEW_ATTEMPT_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        request: NEW_ATTEMPT_REQUEST,
        bridge: {
            ...BRIDGE,
            status: RUNNING_STATUS,
            rolledBackVersion: RELEASE.version,
        },
    },
};

export const OLD_ROLLBACK_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridge: {
            ...BRIDGE,
            rolledBackVersion: CURRENT_VERSION,
        },
    },
};

const UNKNOWN_ERROR_STATUS: UpdateStatusDto = {
    ...RUNNING_STATUS,
    stage: Failed,
    error: 'strange',
};

export const NEVER_CHECKED_STATE: BaseStore = {
    ...STATE,
    settings: {
        ...STATE.settings,
        lastUpdateCheckAt: null,
    },
};

export const FAILED_CHECK_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        checkStatus: UpdateCheckStatusEnum.Failed,
    },
};

export const IDLE_CHECK_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        checkStatus: UpdateCheckStatusEnum.Idle,
    },
};

export const STALE_STATUS_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridge: {
            ...BRIDGE,
            status: STALE_RUNNING_STATUS,
        },
    },
};

export const STAGED_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridge: {
            ...BRIDGE,
            status: DONE_STATUS,
        },
    },
};

export const FAILED_UPDATE_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridge: {
            ...BRIDGE,
            status: FAILED_SIGNATURE_STATUS,
        },
    },
};

export const ROLLED_BACK_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridge: {
            ...BRIDGE,
            status: DONE_STATUS,
            rolledBackVersion: RELEASE.version,
        },
    },
};

export const UNKNOWN_ERROR_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        bridge: {
            ...BRIDGE,
            status: UNKNOWN_ERROR_STATUS,
        },
    },
};

const CURRENT_LATEST_RELEASE: ReleaseDto = {...RELEASE, version: CURRENT_VERSION};

export const UP_TO_DATE_STATE: BaseStore = {
    ...STATE,
    update: {
        ...STATE.update,
        checkStatus: UpdateCheckStatusEnum.UpToDate,
        latest: CURRENT_LATEST_RELEASE,
    },
};
