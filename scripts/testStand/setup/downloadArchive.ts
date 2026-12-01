import fs from 'node:fs';
import path from 'node:path';

import {downloadVerified} from '../../common/downloadVerified.ts';
import type {VerifiedDownloadDto} from '../../common/VerifiedDownloadDto.ts';
import {DOWNLOADS_DIRECTORY} from '../consts.ts';

export const downloadArchive = async (archive: VerifiedDownloadDto) => {
    const archivePath = path.join(DOWNLOADS_DIRECTORY, archive.name);

    if (!fs.existsSync(archivePath)) {
        await downloadVerified(archive, archivePath);
    }

    return archivePath;
};
