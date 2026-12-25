import type {Nullable} from 'infrastructure/common';
import groupBy from 'lodash/groupBy';

import {NoteDto, StreamTargetDto} from '__types/targets';

export const addSharedKeyNotes = (targets: StreamTargetDto[], mainKeyId: Nullable<string>) => {
    const comparedTargets = targets.filter(({keyId}) => keyId !== null && keyId !== mainKeyId);
    const targetsByKeyId = groupBy(comparedTargets, 'keyId');

    return targets.map((target): StreamTargetDto => {
        const [firstTarget] = targetsByKeyId[target.keyId ?? ''] ?? [target];

        if (firstTarget.key === target.key) {
            return target;
        }

        const {targetTitle, platform, outputName} = firstTarget;

        const sharedKeyNote: NoteDto = {
            textKey: 'stats.sameKeyAsTarget',
            values: {name: targetTitle || platform.title || outputName || ''},
            type: 'warning',
        };

        return {
            ...target,
            notes: [...target.notes, sharedKeyNote],
        };
    });
};
