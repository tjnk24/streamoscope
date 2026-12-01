import {spawnSync} from 'node:child_process';

import {SEARCH_ARGUMENTS, STAND_DIRECTORY} from '../consts.ts';
import type {StandProcessDto} from '../types/StandProcessDto.ts';

export const findStandProcesses = (): StandProcessDto[] => {
    const search = spawnSync('powershell.exe', SEARCH_ARGUMENTS, {
        env: {...process.env, STAND_DIRECTORY},
        encoding: 'utf8',
    });

    return search.stdout
        .split(/\r?\n/)
        .filter(line => line.trim() !== '')
        .map(line => {
            const [id, name] = line.trim().split(' ');

            return {id: Number(id), name};
        });
};
