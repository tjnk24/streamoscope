import path from 'node:path';

import {INHERITED_OUTPUT, WINDOWS_TAR} from '../consts.ts';
import {runOrThrow} from '../runOrThrow.ts';

export const createArchive = (archivePath: string, sourceDirectory: string) => {
    const tarArguments: string[] = [
        '-a',
        '-c',
        '-f',
        archivePath,
        '-C',
        path.dirname(sourceDirectory),
        path.basename(sourceDirectory),
    ];

    runOrThrow(WINDOWS_TAR, tarArguments, INHERITED_OUTPUT, `Creating ${archivePath} failed`);
};
