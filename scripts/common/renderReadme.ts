import fs from 'node:fs';
import path from 'node:path';

import {LINE_BREAK_PATTERN, VERSION} from './consts.ts';

export const renderReadme = (templatePath: string, targetDirectory: string) => {
    const readme = fs.readFileSync(templatePath, 'utf8')
        .replaceAll('{{version}}', VERSION)
        .replace(LINE_BREAK_PATTERN, '\r\n');

    fs.writeFileSync(path.join(targetDirectory, 'README.txt'), readme);
};
