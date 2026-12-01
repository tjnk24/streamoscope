import fs from 'node:fs';
import path from 'node:path';

import {ensureMinisign} from '../../buildInstaller/ensureMinisign.ts';
import {createArchive} from '../../common/archive/createArchive.ts';
import {HIDDEN_OUTPUT} from '../../common/consts.ts';
import {runOrThrow} from '../../common/runOrThrow.ts';
import {COMPATIBILITY_FILE_NAME} from '../../serveTestRelease/consts.ts';
import {
    BROKEN_PART_FILES,
    PROJECT_COPY_DIRECTORY,
    SERVED_DIRECTORY,
    TEST_SECRET_KEY_PATH,
} from '../consts.ts';
import type {BrokenPartType} from '../types/brokenRelease.ts';

import {copyProject} from './copyProject.ts';
import {packageTestRelease} from './packageTestRelease.ts';
import {removeProjectCopy} from './removeProjectCopy.ts';

export const buildNewerRelease = async (version: string, brokenPart?: BrokenPartType) => {
    copyProject(version);

    const packageDirectory = packageTestRelease(PROJECT_COPY_DIRECTORY, version);
    const archivePath = path.join(SERVED_DIRECTORY, `streamoscope-${version}.zip`);
    const compatibilityPath = path.join(SERVED_DIRECTORY, COMPATIBILITY_FILE_NAME);

    if (brokenPart) {
        const {relativePath, content} = BROKEN_PART_FILES[brokenPart];
        fs.writeFileSync(path.join(packageDirectory, relativePath), content);
    }

    fs.rmSync(SERVED_DIRECTORY, {recursive: true, force: true});
    fs.mkdirSync(SERVED_DIRECTORY, {recursive: true});
    createArchive(archivePath, packageDirectory);

    fs.copyFileSync(path.join(packageDirectory, COMPATIBILITY_FILE_NAME), compatibilityPath);
    removeProjectCopy();

    const minisign = await ensureMinisign();

    [archivePath, compatibilityPath].forEach(filePath => {
        const signArguments: string[] = [
            '-S',
            '-s',
            TEST_SECRET_KEY_PATH,
            '-m',
            filePath,
        ];

        runOrThrow(minisign, signArguments, HIDDEN_OUTPUT, `Signing ${filePath} failed`);
    });

    console.log(`Release ${version}${brokenPart ? ` with a broken ${brokenPart}` : ''} is in ${SERVED_DIRECTORY}`);
};
