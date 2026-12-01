import {randomBytes} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import {
    FAKE_MULTI_RTMP_SCRIPT,
    GLOBAL_INI_LINES,
    MULTI_RTMP_CONFIG,
    MULTI_RTMP_CONFIG_PATH,
    OBS_CONFIG_DIRECTORY,
    OBS_PORTABLE_MARKER,
    OBS_WEBSOCKET_CONFIG_PATH,
    PROFILE_INI_LINES,
    STAND_COLLECTION,
    STAND_COLLECTION_NAME,
    STAND_STREAM_SERVICE,
    STAND_WEBSOCKET_CONFIG,
    USER_INI_LINES,
    UTF8_BOM,
} from '../consts.ts';

export const writeObsConfig = (isPluginInstalled: boolean) => {
    const profileDirectory = path.join(OBS_CONFIG_DIRECTORY, 'basic', 'profiles', STAND_COLLECTION_NAME);
    const scenesDirectory = path.join(OBS_CONFIG_DIRECTORY, 'basic', 'scenes');

    const collection = {
        ...STAND_COLLECTION,
        modules: {
            'scripts-tool': isPluginInstalled ? [] : [FAKE_MULTI_RTMP_SCRIPT],
        },
    };

    const webSocketConfig = {
        ...STAND_WEBSOCKET_CONFIG,
        server_password: randomBytes(16).toString('hex'),
    };

    fs.mkdirSync(profileDirectory, {recursive: true});
    fs.mkdirSync(scenesDirectory, {recursive: true});
    fs.mkdirSync(path.dirname(OBS_WEBSOCKET_CONFIG_PATH), {recursive: true});
    fs.writeFileSync(OBS_PORTABLE_MARKER, '');
    fs.writeFileSync(path.join(OBS_CONFIG_DIRECTORY, 'global.ini'), `${UTF8_BOM}${GLOBAL_INI_LINES.join('\n')}`);
    fs.writeFileSync(path.join(OBS_CONFIG_DIRECTORY, 'user.ini'), `${UTF8_BOM}${USER_INI_LINES.join('\n')}`);
    fs.writeFileSync(path.join(profileDirectory, 'basic.ini'), PROFILE_INI_LINES.join('\n'));
    fs.writeFileSync(path.join(profileDirectory, 'service.json'), JSON.stringify(STAND_STREAM_SERVICE));
    fs.writeFileSync(MULTI_RTMP_CONFIG_PATH, JSON.stringify(MULTI_RTMP_CONFIG, null, 4));
    fs.writeFileSync(path.join(scenesDirectory, `${STAND_COLLECTION_NAME}.json`), JSON.stringify(collection, null, 4));
    fs.writeFileSync(OBS_WEBSOCKET_CONFIG_PATH, JSON.stringify(webSocketConfig, null, 4));
};
