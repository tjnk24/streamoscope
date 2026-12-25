import isPlainObject from 'lodash/isPlainObject';

import {SettingsDto} from '__types/app/settings';
import {StreamTargetDto} from '__types/targets';
import {getOutputKey} from '__utils/bridge/getOutputKey';

export const getCardKeyRenames = (targets: StreamTargetDto[], {cardOrder, hiddenCards, cardPlatforms}: SettingsDto) => {
    const platformKeys = isPlainObject(cardPlatforms) ? Object.keys(cardPlatforms) : [];
    const hiddenKeys = hiddenCards.map(({key}) => key);
    const savedKeys = new Set([...cardOrder, ...hiddenKeys, ...platformKeys]);
    const renames: Record<string, string> = {};

    targets.forEach(({key, outputId}) => {
        const previousKey = outputId === null ? key : getOutputKey({id: outputId});

        if (previousKey !== key && savedKeys.has(previousKey)) {
            renames[previousKey] ??= key;
        }
    });

    return renames;
};
