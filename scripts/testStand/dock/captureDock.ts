import fs from 'node:fs';

import {SCREENSHOT_COMMANDS} from '../consts.ts';

import {sendDockCommands} from './sendDockCommands.ts';

export const captureDock = async (filePath: string) => {
    const {data} = await sendDockCommands(SCREENSHOT_COMMANDS);
    fs.writeFileSync(filePath, Buffer.from(data ?? '', 'base64'));
};
