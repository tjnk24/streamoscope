import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';
import {
    JournalLevelEnum,
    JournalOutputSnapshotDto,
    JournalSnapshotDto,
} from '__types/journal';
import type {JournalEntryDto} from '__types/journal';
import {HealthLevelEnum} from '__types/stats/views';
import {ThemeModeEnum} from '__types/theme';
import {UpdateStageEnum} from '__types/update/bridgeUpdate';
import {UpdateCheckStatusEnum} from '__types/update/UpdateCheckStatusEnum';

const {
    Warn,
    Info,
    Error: ErrorLevel,
} = JournalLevelEnum;

const {Identified, Closed} = ConnectionStatusEnum;

const OUTPUT: JournalOutputSnapshotDto = {
    label: 'Twitch',
    isActive: true,
    isReconnecting: false,
    level: HealthLevelEnum.Ok,
    recentDropped: 0,
    chosenPlatform: null,
};

export const SNAPSHOT: JournalSnapshotDto = {
    status: Identified,
    lastCloseCode: null,
    obsDescription: 'obs=33.0.1 websocket=5.6.2 platform=Windows 11',
    isSwitchingCollection: false,
    bridgeVersion: 5,
    isBridgeMissing: false,
    checkStatus: UpdateCheckStatusEnum.Idle,
    updateStage: null,
    updateVersion: null,
    updateError: null,
    rolledBackVersion: null,
    targetsDescription: 'Twitch(plugin)',
    outputs: [OUTPUT],
    port: 4455,
    language: null,
    themeMode: ThemeModeEnum.Obs,
    isShowOutputCards: true,
    isShowGeneralCard: true,
    hiddenCardKeys: '',
    isAutoUpdateEnabled: true,
};

export const FAILED_UPDATE_ENTRY: JournalEntryDto = {
    level: ErrorLevel,
    source: 'panel',
    message: 'update stage=failed version=2.0.0 error=signature',
};

export const LOST_CONNECTION_ENTRIES: JournalEntryDto[] = [{
    level: Warn,
    source: 'obs',
    message: `connection ${Identified} -> ${Closed} code=1006`,
}];

export const ROLLBACK_ENTRIES: JournalEntryDto[] = [{
    level: Warn,
    source: 'panel',
    message: 'rolled back version=2.0.0',
}];

export const HEALTH_ENTRIES: JournalEntryDto[] = [{
    level: Warn,
    source: 'Twitch',
    message: 'status ok -> warn dropped_1m=40',
}];

export const CHOSEN_PLATFORM_ENTRIES: JournalEntryDto[] = [{
    level: Info,
    source: 'Twitch',
    message: 'chosen platform=Boosty',
}];

export const CHANGED_SETTINGS_ENTRIES: JournalEntryDto[] = [{
    level: Info,
    source: 'user',
    message: 'changed auto_update=false',
}];

export const HIDDEN_CARDS_ENTRIES: JournalEntryDto[] = [{
    level: Info,
    source: 'user',
    message: 'changed hidden_cards=main,plugin:5be0c1d2',
}];

export const PICKED_COLORS_ENTRIES: JournalEntryDto[] = [{
    level: Info,
    source: 'user',
    message: 'changed colors=light',
}];

export const CLOSED_SNAPSHOT: JournalSnapshotDto = {
    ...SNAPSHOT,
    status: ConnectionStatusEnum.Closed,
    lastCloseCode: 1006,
};

export const MISSING_BRIDGE_SNAPSHOT: JournalSnapshotDto = {
    ...SNAPSHOT,
    isBridgeMissing: true,
    bridgeVersion: null,
};

export const FAILED_UPDATE_SNAPSHOT: JournalSnapshotDto = {
    ...SNAPSHOT,
    updateStage: UpdateStageEnum.Failed,
    updateVersion: '2.0.0',
    updateError: 'signature',
};

export const ROLLED_BACK_SNAPSHOT: JournalSnapshotDto = {
    ...SNAPSHOT,
    rolledBackVersion: '2.0.0',
};

const UNSTABLE_OUTPUT: JournalOutputSnapshotDto = {
    ...OUTPUT,
    level: HealthLevelEnum.Warn,
    recentDropped: 40,
};

export const RECONNECTING_SNAPSHOT: JournalSnapshotDto = {
    ...SNAPSHOT,
    outputs: [{...OUTPUT, isReconnecting: true}],
};

export const STOPPED_SNAPSHOT: JournalSnapshotDto = {
    ...SNAPSHOT,
    outputs: [
        {
            ...OUTPUT,
            isActive: false,
            level: HealthLevelEnum.Off,
        },
    ],
};

export const CHOSEN_PLATFORM_SNAPSHOT: JournalSnapshotDto = {
    ...SNAPSHOT,
    outputs: [{...OUTPUT, chosenPlatform: 'Boosty'}],
};

export const NO_AUTO_UPDATE_SNAPSHOT: JournalSnapshotDto = {
    ...SNAPSHOT,
    isAutoUpdateEnabled: false,
};

export const HIDDEN_CARDS_SNAPSHOT: JournalSnapshotDto = {
    ...SNAPSHOT,
    hiddenCardKeys: 'main,plugin:5be0c1d2',
};

export const LIGHT_COLORS_SNAPSHOT: JournalSnapshotDto = {
    ...SNAPSHOT,
    themeMode: ThemeModeEnum.Light,
};

export const UNSTABLE_SNAPSHOT: JournalSnapshotDto = {...SNAPSHOT, outputs: [UNSTABLE_OUTPUT]};
