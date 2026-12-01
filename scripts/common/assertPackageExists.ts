import fs from 'node:fs';
import path from 'node:path';

import {PACKAGE_DIRECTORY, ROOT_DIRECTORY} from './consts.ts';

export const assertPackageExists = () => {
    if (!fs.existsSync(PACKAGE_DIRECTORY)) {
        throw new Error(`${path.relative(ROOT_DIRECTORY, PACKAGE_DIRECTORY)} is missing, run npm run package:release first`);
    }
};
