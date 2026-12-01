import type {SpawnSyncOptions} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import {stageTestUpdater} from '../../buildInstaller/stageTestUpdater.ts';
import {runOrThrow} from '../../common/runOrThrow.ts';
import {TEST_RELEASE_ORIGIN} from '../../serveTestRelease/consts.ts';
import {
    PACKAGING_OPTIONS,
    REGISTRY_KEY_PATTERN,
    STAND_REGISTRY_KEY_LINE,
    TEST_BUILDS_CACHE_DIRECTORY,
    TEST_PUBLIC_KEY_PATH,
} from '../consts.ts';

export const packageTestRelease = (projectDirectory: string, version: string) => {
    const [, publicKey] = fs.readFileSync(TEST_PUBLIC_KEY_PATH, 'utf8').split(/\r?\n/);

    const packagingOptions: SpawnSyncOptions = {
        cwd: projectDirectory,
        env: {
            ...process.env,
            TEST_UPDATE_SERVER: TEST_RELEASE_ORIGIN,
            TEST_UPDATE_PUBLIC_KEY: publicKey,
            RSPACK_CACHE_DIRECTORY: TEST_BUILDS_CACHE_DIRECTORY,
        },
        ...PACKAGING_OPTIONS,
    };

    runOrThrow('npm run package:release', [], packagingOptions, `npm run package:release failed in ${projectDirectory}`);

    const packageDirectory = path.join(projectDirectory, 'release', `streamoscope-${version}`);
    const updaterDirectory = path.join(packageDirectory, 'updater');
    const constsPath = path.join(updaterDirectory, 'UpdateWidget', 'consts.ps1');
    const consts = fs.readFileSync(constsPath, 'utf8');

    if (!REGISTRY_KEY_PATTERN.test(consts)) {
        throw new Error(`${constsPath} no longer has the registry key the stand replaces`);
    }

    stageTestUpdater(TEST_RELEASE_ORIGIN, publicKey, path.join(updaterDirectory, 'Update-Widget.ps1'));
    fs.writeFileSync(constsPath, consts.replace(REGISTRY_KEY_PATTERN, () => STAND_REGISTRY_KEY_LINE));

    return packageDirectory;
};
