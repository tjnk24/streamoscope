import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    MigratedSettingsDto,
    SettingsDto,
    StoredSettingsDto,
} from '__types/app/settings';
import {DEFAULT_SETTINGS} from '__utils/consts';

import {migrateSettings} from '../migrateSettings';

import {MIGRATIONS} from './consts';

describe('migrateSettings', () => {
    it('gives defaults when nothing is stored', () => {
        const expectedResult: MigratedSettingsDto = {
            settings: DEFAULT_SETTINGS,
            isDiscarded: false,
            isChanged: false,
        };

        expect(migrateSettings(null)).toEqual(expectedResult);
    });

    it('treats settings without a version as version 1 and adds the version', () => {
        const result = migrateSettings({port: 4460, isShowGeneralCard: false});

        const expectedSettings: SettingsDto = {
            ...DEFAULT_SETTINGS,
            port: 4460,
            isShowGeneralCard: false,
        };

        expect(result.settings).toEqual(expectedSettings);
        expect(result.isChanged).toBe(true);
        expect(result.isDiscarded).toBe(false);
    });

    it('carries the choice about update checks over to automatic updates and drops the old reminders', () => {
        const stored: StoredSettingsDto = {
            settingsVersion: 1,
            isAutoUpdateCheckEnabled: false,
            skippedUpdateVersion: '0.2.0',
            updateRemindAt: 1000,
            lastSeenVersion: '0.1.0',
        };

        const {settings} = migrateSettings(stored);

        const expectedSettings: SettingsDto = {
            ...DEFAULT_SETTINGS,
            isAutoUpdateEnabled: false,
        };

        expect(settings).toEqual(expectedSettings);
        expect(settings).not.toHaveProperty('isAutoUpdateCheckEnabled');
        expect(settings).not.toHaveProperty('skippedUpdateVersion');
        expect(settings).not.toHaveProperty('updateRemindAt');
        expect(settings).not.toHaveProperty('lastSeenVersion');
    });

    it('turns automatic updates on when version 1 has no choice stored', () => {
        expect(migrateSettings({settingsVersion: 1}).settings.isAutoUpdateEnabled).toBe(true);
    });

    it('keeps current settings as they are', () => {
        const stored: SettingsDto = {...DEFAULT_SETTINGS, port: 4470};

        const expectedResult: MigratedSettingsDto = {
            settings: stored,
            isDiscarded: false,
            isChanged: false,
        };

        expect(migrateSettings(stored)).toEqual(expectedResult);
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
        const storedSettings: StoredSettingsDto = {
            settingsVersion: 1,
            obsPort: 4480,
            showCard: false,
        };

        const result = migrateSettings(storedSettings, MIGRATIONS, 3);

        const expectedSettings: StoredSettingsDto = {
            settingsVersion: 3,
            port: 4480,
            cardMode: 'hidden',
        };

        expect(result.settings).toMatchObject(expectedSettings);
        expect(result.settings).not.toHaveProperty('obsPort');
        expect(result.settings).not.toHaveProperty('showCard');
        expect(result.isChanged).toBe(true);
    });

    it('starts from the stored version', () => {
        const storedSettings: StoredSettingsDto = {
            settingsVersion: 2,
            port: 4490,
            showCard: true,
        };

        const result = migrateSettings(storedSettings, MIGRATIONS, 3);

        const expectedSettings: StoredSettingsDto = {
            settingsVersion: 3,
            port: 4490,
            cardMode: 'full',
        };

        expect(result.settings).toMatchObject(expectedSettings);
    });

    it.each([
        ['a string', 'settings'],
        ['an array', [1, 2]],
        ['a version from the future', {settingsVersion: 99}],
        ['a broken version', {settingsVersion: 'two'}],
        ['a version below 1', {settingsVersion: 0}],
    ])('discards %s and gives defaults', (_name, stored) => {
        const expectedResult: MigratedSettingsDto = {
            settings: DEFAULT_SETTINGS,
            isDiscarded: true,
            isChanged: true,
        };

        expect(migrateSettings(stored)).toEqual(expectedResult);
    });

    it('discards settings when a migration is missing', () => {
        expect(migrateSettings({settingsVersion: 1}, [MIGRATIONS[0]], 3).isDiscarded).toBe(true);
    });
});
