import {
    describe,
    expect,
    it,
} from 'vitest';

import {parseUpdateStatus} from '../parseUpdateStatus';

import {FAILED_UPDATE_STATUS, UPDATE_STATUS} from './consts';

describe('parseUpdateStatus', () => {
    it('reads the status the updater writes', () => {
        expect(parseUpdateStatus(JSON.stringify(UPDATE_STATUS))).toEqual(UPDATE_STATUS);
    });

    it('reads a failed status with an error code', () => {
        expect(parseUpdateStatus(JSON.stringify(FAILED_UPDATE_STATUS))).toEqual(FAILED_UPDATE_STATUS);
    });

    it.each([
        ['nothing', null],
        ['an empty string', ''],
        ['broken JSON', '{"stage":'],
        ['an unknown stage', JSON.stringify({...UPDATE_STATUS, stage: 'rebooting'})],
        ['a missing version', JSON.stringify({...UPDATE_STATUS, version: undefined})],
        ['a text percent', JSON.stringify({...UPDATE_STATUS, percent: '42'})],
        ['an array', '[]'],
    ])('gives null for %s', (_name, raw) => {
        expect(parseUpdateStatus(raw)).toBeNull();
    });
});
