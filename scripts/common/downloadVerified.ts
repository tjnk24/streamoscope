import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import type {VerifiedDownloadDto} from './VerifiedDownloadDto.ts';

export const downloadVerified = async ({name, url, sha256}: VerifiedDownloadDto, targetPath: string) => {
    console.log(`Downloading ${url}`);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Downloading ${name} failed: HTTP ${response.status}`);
    }

    const content = Buffer.from(await response.arrayBuffer());
    const hash = createHash('sha256').update(content).digest('hex');

    if (hash !== sha256) {
        throw new Error(`${name} has SHA-256 ${hash}, expected ${sha256}`);
    }

    fs.mkdirSync(path.dirname(targetPath), {recursive: true});
    fs.writeFileSync(targetPath, content);
};
