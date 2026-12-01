import fs from 'node:fs';

import {ensureMinisign} from '../../buildInstaller/ensureMinisign.ts';
import {HIDDEN_OUTPUT} from '../../common/consts.ts';
import {runOrThrow} from '../../common/runOrThrow.ts';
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
    runOrThrow(await ensureMinisign(), GENERATE_ARGUMENTS, HIDDEN_OUTPUT, 'Generating the test signing key failed');
};
