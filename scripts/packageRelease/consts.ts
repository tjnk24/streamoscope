import path from 'node:path';

import {
    INSTALLER_DIRECTORY,
    PACKAGE_DIRECTORY,
    ROOT_DIRECTORY,
} from '../common/consts.ts';

export const FONT_LICENSE_SOURCE = path.join(
    ROOT_DIRECTORY,
    'node_modules',
    '@fontsource-variable',
    'inter',
    'LICENSE',
);

export const FONT_LICENSE_TARGET = path.join(PACKAGE_DIRECTORY, 'dock', 'fonts', 'Inter-LICENSE.txt');

export const BRIDGE_SOURCE_DIRECTORY = path.join(ROOT_DIRECTORY, 'obs-script');

export const BRIDGE_TESTS_DIRECTORY = path.join(BRIDGE_SOURCE_DIRECTORY, 'tests');

export const README_TEMPLATE_PATH = path.join(import.meta.dirname, 'README.template.txt');

export const UPDATER_SOURCE_DIRECTORY = path.join(INSTALLER_DIRECTORY, 'updater');

export const UPDATER_TARGET_DIRECTORY = path.join(PACKAGE_DIRECTORY, 'updater');
