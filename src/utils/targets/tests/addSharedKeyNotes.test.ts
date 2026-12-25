import {
    describe,
    expect,
    it,
} from 'vitest';

import {addSharedKeyNotes} from '../discoverTargets/addSharedKeyNotes';

import {
    SHARED_KEY_ID,
    SHARED_KEY_NOTES,
    SHARED_KEY_TARGETS,
} from './consts';

describe('addSharedKeyNotes', () => {
    it('warns once about two targets with the same stream key and names the first one', () => {
        const targets = addSharedKeyNotes(SHARED_KEY_TARGETS, null);

        expect(targets.map(({notes}) => notes)).toEqual(SHARED_KEY_NOTES);
    });

    it('leaves the key of the main stream to its own warning', () => {
        expect(addSharedKeyNotes(SHARED_KEY_TARGETS, SHARED_KEY_ID)).toEqual(SHARED_KEY_TARGETS);
    });
});
