import {
    describe,
    expect,
    it,
} from 'vitest';

import {SettingsDto} from '__types/app/settings';
import {DEFAULT_SETTINGS} from '__utils/consts';

import {migrateSettings} from '../migrateSettings';

import {
    AUTO_UPDATE_OFF_SETTINGS,
    CURRENT_MIGRATION_RESULT,
    CURRENT_STORED_SETTINGS,
    DEFAULT_MIGRATION_RESULT,
    DISCARDED_RESULT,
    MIGRATED_FROM_ONE,
    MIGRATED_FROM_TWO,
    MIGRATIONS,
    OLD_UPDATE_SETTINGS,
    STORED_VERSION_ONE,
    STORED_VERSION_TWO,
    VERSIONLESS_MIGRATED_SETTINGS,
} from './consts';

describe('migrateSettings', () => {
    it('gives defaults when nothing is stored', () => {
        expect(migrateSettings(null)).toEqual(DEFAULT_MIGRATION_RESULT);
    });

    it('treats settings without a version as version 1 and adds the version', () => {
        const result = migrateSettings({port: 4460, isShowGeneralCard: false});

        expect(result.settings).toEqual(VERSIONLESS_MIGRATED_SETTINGS);
        expect(result.isChanged).toBe(true);
        expect(result.isDiscarded).toBe(false);
    });

    it('carries the choice about update checks over to automatic updates and drops the old reminders', () => {
        const {settings} = migrateSettings(OLD_UPDATE_SETTINGS);

        expect(settings).toEqual(AUTO_UPDATE_OFF_SETTINGS);
        expect(settings).not.toHaveProperty('isAutoUpdateCheckEnabled');
        expect(settings).not.toHaveProperty('skippedUpdateVersion');
        expect(settings).not.toHaveProperty('updateRemindAt');
        expect(settings).not.toHaveProperty('lastSeenVersion');
    });

    it('turns automatic updates on when version 1 has no choice stored', () => {
        expect(migrateSettings({settingsVersion: 1}).settings.isAutoUpdateEnabled).toBe(true);
    });

    it('keeps current settings as they are', () => {
        expect(migrateSettings(CURRENT_STORED_SETTINGS)).toEqual(CURRENT_MIGRATION_RESULT);
    });

    it.each([false, true])('preserves the stream cards choice: %s', isShowOutputCards => {
        const stored: SettingsDto = {...DEFAULT_SETTINGS, isShowOutputCards};

        expect(migrateSettings(stored).settings.isShowOutputCards).toBe(isShowOutputCards);
    });

    it('shows stream cards to existing installations', () => {
        const {isShowOutputCards: _isShowOutputCards, ...stored} = DEFAULT_SETTINGS;

        expect(migrateSettings(stored).settings.isShowOutputCards).toBe(true);
    });

    it('runs every migration in order, whatever order they are listed in', () => {
        const result = migrateSettings(STORED_VERSION_ONE, MIGRATIONS, 3);

        expect(result.settings).toMatchObject(MIGRATED_FROM_ONE);
        expect(result.settings).not.toHaveProperty('obsPort');
        expect(result.settings).not.toHaveProperty('showCard');
        expect(result.isChanged).toBe(true);
    });

    it('starts from the stored version', () => {
        const result = migrateSettings(STORED_VERSION_TWO, MIGRATIONS, 3);

        expect(result.settings).toMatchObject(MIGRATED_FROM_TWO);
    });

    it.each([
        ['a string', 'settings'],
        ['an array', [1, 2]],
        ['a version from the future', {settingsVersion: 99}],
        ['a broken version', {settingsVersion: 'two'}],
        ['a version below 1', {settingsVersion: 0}],
    ])('discards %s and gives defaults', (_name, stored) => {
        expect(migrateSettings(stored)).toEqual(DISCARDED_RESULT);
    });

    it('discards settings when a migration is missing', () => {
        expect(migrateSettings({settingsVersion: 1}, [MIGRATIONS[0]], 3).isDiscarded).toBe(true);
    });
});
