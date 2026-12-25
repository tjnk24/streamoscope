import type {Nullable} from 'infrastructure/common';
import sortBy from 'lodash/sortBy';

import {BridgeConfiguredTargetDto} from '__types/bridge';
import {OutputOriginEnum, StreamTargetDto} from '__types/targets';
import {getOutputKey} from '__utils/bridge/getOutputKey';
import {PLUGIN_OUTPUT_NAMES} from '__utils/consts';

import {SAME_KEY_NOTE} from '../../consts';
import {detectPlatform} from '../detectPlatform';

export const buildIdentifiedTargets = (outputs: BridgeConfiguredTargetDto[], titles: Map<string, string>, mainKeyId: Nullable<string>) => {
    const targets = outputs.map((output): StreamTargetDto => {
        const {name, server, id, keyId} = output;
        const key = getOutputKey(output);
        const targetTitle = titles.get(key) || null;

        return {
            key,
            origin: OutputOriginEnum.Plugin,
            outputName: name,
            outputId: id,
            keyId: keyId ?? null,
            pluginName: PLUGIN_OUTPUT_NAMES[name] || null,
            targetTitle,
            platform: detectPlatform(null, server, targetTitle),
            notes: mainKeyId !== null && keyId === mainKeyId ? [SAME_KEY_NOTE] : [],
        };
    });

    const byPlatformTitle = ({platform}: StreamTargetDto) => platform.title?.toLowerCase() ?? '';

    return sortBy(targets, [byPlatformTitle, 'key']);
};
