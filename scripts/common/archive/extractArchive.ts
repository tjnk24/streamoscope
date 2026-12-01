import fs from 'node:fs';

import {INHERITED_OUTPUT, WINDOWS_TAR} from '../consts.ts';
import {runOrThrow} from '../runOrThrow.ts';

export const extractArchive = (archivePath: string, targetDirectory: string, members: string[] = []) => {
    fs.mkdirSync(targetDirectory, {recursive: true});

    const tarArguments: string[] = [
        '-xf',
        archivePath,
        '-C',
        targetDirectory,
        ...members,
    ];

    runOrThrow(WINDOWS_TAR, tarArguments, INHERITED_OUTPUT, `Unpacking ${archivePath} failed`);
};
