import {SettingsMigrationDto} from '__types/app/settings';
import type {
    MigratedSettingsDto,
    SettingsDto,
    StoredSettingsDto,
} from '__types/app/settings';
import {DEFAULT_SETTINGS} from '__utils/consts';

export const MIGRATIONS: SettingsMigrationDto[] = [
    {
        fromVersion: 2,
        migrate: ({showCard, ...settings}) => ({
            ...settings,
            cardMode: showCard === false ? 'hidden' : 'full',
        }),
    },
    {
        fromVersion: 1,
        migrate: ({obsPort, ...settings}) => ({...settings, port: obsPort}),
    },
];

export const DEFAULT_MIGRATION_RESULT: MigratedSettingsDto = {
    settings: DEFAULT_SETTINGS,
    isDiscarded: false,
    isChanged: false,
};

export const OLD_UPDATE_SETTINGS: StoredSettingsDto = {
    settingsVersion: 1,
    isAutoUpdateCheckEnabled: false,
    skippedUpdateVersion: '0.2.0',
    updateRemindAt: 1000,
    lastSeenVersion: '0.1.0',
};

export const STORED_VERSION_ONE: StoredSettingsDto = {
    settingsVersion: 1,
    obsPort: 4480,
    showCard: false,
};

export const MIGRATED_FROM_ONE: StoredSettingsDto = {
    settingsVersion: 3,
    port: 4480,
    cardMode: 'hidden',
};

export const STORED_VERSION_TWO: StoredSettingsDto = {
    settingsVersion: 2,
    port: 4490,
    showCard: true,
};

export const MIGRATED_FROM_TWO: StoredSettingsDto = {
    settingsVersion: 3,
    port: 4490,
    cardMode: 'full',
};

export const VERSIONLESS_MIGRATED_SETTINGS: SettingsDto = {
    ...DEFAULT_SETTINGS,
    port: 4460,
    isShowGeneralCard: false,
};

export const AUTO_UPDATE_OFF_SETTINGS: SettingsDto = {
    ...DEFAULT_SETTINGS,
    isAutoUpdateEnabled: false,
};

export const CURRENT_STORED_SETTINGS: SettingsDto = {...DEFAULT_SETTINGS, port: 4470};

export const CURRENT_MIGRATION_RESULT: MigratedSettingsDto = {
    settings: CURRENT_STORED_SETTINGS,
    isDiscarded: false,
    isChanged: false,
};

export const DISCARDED_RESULT: MigratedSettingsDto = {
    settings: DEFAULT_SETTINGS,
    isDiscarded: true,
    isChanged: true,
};
