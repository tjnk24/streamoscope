import fs from 'node:fs';

import {
    BRIDGE_PARAMETER,
    CONNECTION_WAIT_MS,
    MULTI_RTMP_CONFIG_PATH,
} from '../../../consts.ts';
import {sendObsRequest} from '../../../obs/sendObsRequest.ts';
import {waitFor} from '../../../processes/waitFor.ts';
import type {BridgeDataDto} from '../../../types/obs.ts';
import type {MultiRtmpConfigDto} from '../../../types/rtmp.ts';

export const saveMultiRtmpConfig = async (config: MultiRtmpConfigDto) => {
    const {parameterValue: previousValue} = await sendObsRequest('GetProfileParameter', BRIDGE_PARAMETER);
    const {configuredTargets: previousTargets} = JSON.parse(String(previousValue)) as BridgeDataDto;

    fs.writeFileSync(MULTI_RTMP_CONFIG_PATH, JSON.stringify(config, null, 4));

    await waitFor('the bridge to read the changed obs-multi-rtmp.json', async () => {
        const {parameterValue} = await sendObsRequest('GetProfileParameter', BRIDGE_PARAMETER);
        const {configuredTargets} = JSON.parse(String(parameterValue)) as BridgeDataDto;

        return JSON.stringify(configuredTargets) !== JSON.stringify(previousTargets);
    }, CONNECTION_WAIT_MS);
};
