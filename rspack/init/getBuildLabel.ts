import {spawnSync} from 'node:child_process';

export const getBuildLabel = () => {
    if (process.env.GITHUB_REF_TYPE === 'tag') {
        return '';
    }

    const describeArguments: string[] = [
        'describe',
        '--tags',
        '--always',
        '--dirty',
        '--match',
        'v*',
    ];

    const description = spawnSync('git', describeArguments, {encoding: 'utf8'});

    return description.status === 0 ? description.stdout.trim() : 'unknown';
};
