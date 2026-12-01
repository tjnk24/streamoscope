import type {SpawnSyncOptions} from 'node:child_process';
import path from 'node:path';

import packageJson from '../../package.json' with {type: 'json'};

export const VERSION = packageJson.version;

export const ROOT_DIRECTORY = path.resolve(import.meta.dirname, '../..');

export const RELEASE_DIRECTORY = path.join(ROOT_DIRECTORY, 'release');

export const PACKAGE_DIRECTORY = path.join(RELEASE_DIRECTORY, `streamoscope-${VERSION}`);

export const INSTALLER_DIRECTORY = path.join(ROOT_DIRECTORY, 'installer');

export const WINDOWS_TAR = path.join(process.env.SystemRoot ?? 'C:\Windows', 'System32', 'tar.exe');

export const INHERITED_OUTPUT: SpawnSyncOptions = {stdio: 'inherit'};

export const HIDDEN_OUTPUT: SpawnSyncOptions = {stdio: 'ignore'};

export const LINE_BREAK_PATTERN = /\r?\n/g;
