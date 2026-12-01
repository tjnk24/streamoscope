import fs from 'node:fs';

import {extractArchive} from '../common/archive/extractArchive.ts';
import {downloadVerified} from '../common/downloadVerified.ts';

import {
    MINISIGN_ARCHIVE,
    MINISIGN_ARCHIVE_PATH,
    MINISIGN_CACHE_DIRECTORY,
    MINISIGN_EXECUTABLE,
} from './consts.ts';

export const ensureMinisign = async () => {
    if (fs.existsSync(MINISIGN_EXECUTABLE)) {
        return MINISIGN_EXECUTABLE;
    }

    fs.rmSync(MINISIGN_CACHE_DIRECTORY, {recursive: true, force: true});
    await downloadVerified(MINISIGN_ARCHIVE, MINISIGN_ARCHIVE_PATH);
    extractArchive(MINISIGN_ARCHIVE_PATH, MINISIGN_CACHE_DIRECTORY);

    if (!fs.existsSync(MINISIGN_EXECUTABLE)) {
        throw new Error('Extracting minisign failed');
    }

    return MINISIGN_EXECUTABLE;
};
