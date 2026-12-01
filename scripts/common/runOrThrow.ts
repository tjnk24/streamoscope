import {spawnSync, type SpawnSyncOptions} from 'node:child_process';

export const runOrThrow = (command: string, commandArguments: string[], options: SpawnSyncOptions, failureMessage: string) => {
    const result = spawnSync(command, commandArguments, options);

    if (result.status !== 0) {
        throw new Error(`${failureMessage} (exit code ${result.status})`);
    }
};
