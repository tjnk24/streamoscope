import {spawnSync} from 'node:child_process';
import fs from 'node:fs';

import {ensureMinisign} from '../../buildInstaller/ensureMinisign.ts';
import {
    GENERATE_ARGUMENTS,
    TEST_KEY_DIRECTORY,
    TEST_SECRET_KEY_PATH,
} from '../consts.ts';

export const ensureTestKey = async () => {
    if (fs.existsSync(TEST_SECRET_KEY_PATH)) {
        return;
    }

    fs.mkdirSync(TEST_KEY_DIRECTORY, {recursive: true});

    const generation = spawnSync(await ensureMinisign(), GENERATE_ARGUMENTS, {stdio: 'ignore'});

    if (generation.status !== 0) {
        throw new Error('Generating the test signing key failed');
    }
};
