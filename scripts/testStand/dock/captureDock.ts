import fs from 'node:fs';

import type {DockCommandDto} from '../types/dock.ts';

import {sendDockCommands} from './sendDockCommands.ts';

export const captureDock = async (filePath: string) => {
    const commands: DockCommandDto[] = [
        {
            method: 'Page.captureScreenshot',
            params: {format: 'png'},
        },
    ];

    const {data} = await sendDockCommands(commands);
    fs.writeFileSync(filePath, Buffer.from(data ?? '', 'base64'));
};
