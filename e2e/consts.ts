import type {Locator} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

import type {PackageJsonDto, SettingsInitDto} from './types';

export const DOCK_URL = pathToFileURL(path.resolve('build/index.html')).href;

export const DOCK_VERSION = (JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8')) as PackageJsonDto).version;

export const SETTINGS_INIT: SettingsInitDto = {
    storageKey: 'streamoscope.settings',
    settings: {
        settingsVersion: 2,
        language: 'en',
        themeMode: 'dark',
        isMockEnabled: true,
        isAutoUpdateEnabled: false,
    },
};

export const CLOCK_INSTALL_TIME = new Date('2026-01-05T11:59:00Z');

export const START_TIME = new Date('2026-01-05T12:00:00Z');

export const MISSING_OBS_THEME_ERROR = /^Failed to load resource: net::ERR_FILE_NOT_FOUND \(file:\/\/\S+\/obs-theme\.js(\?\d+)?\)$/;

export const RANDOM_SEED = 20260105;

export const FIRST_POLL_WAIT_MS = 2000;

export const STREAMS_START_WAIT_MS = 20_000;

export const ANIMATION_WAIT_MS = 1000;

export const ANIMATION_CLOCK_STEP_MS = 250;

export const HIDDEN_CARD_TOAST_WAIT_MS = 6000;

export const CARD_DRAG_START_SHIFT = 20;

export const CARD_DRAG_STEPS = 10;

export const NETWORK_REQUEST_PATTERN = /^https?:\/\//;

export const SAME_KEY_FILTER: Parameters<Locator['filter']>[0] = {
    hasText: 'already taken by the main OBS stream',
};
