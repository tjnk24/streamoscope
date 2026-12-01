import {
    describe,
    expect,
    it,
} from 'vitest';

import {RequestStatusEnum} from '__types/api/request';

import {createRequestSlice} from '../createRequestSlice';

import {
    DATA,
    FAILED_STATE,
    INITIAL_STATE,
    SUCCESS_STATE,
} from './consts';

const {reducer, actions} = createRequestSlice<string[]>('items');

describe('createRequestSlice', () => {
    it('starts with nothing loaded', () => {
        expect(reducer(undefined, {type: 'init'})).toEqual(INITIAL_STATE);
    });

    it('keeps the data after a successful request', () => {
        const pending = reducer(INITIAL_STATE, actions.pending());

        expect(pending.status).toBe(RequestStatusEnum.Pending);

        expect(reducer(pending, actions.success(DATA))).toEqual(SUCCESS_STATE);
    });

    it('keeps the error text after a failed request and forgets everything on reset', () => {
        const failed = reducer(INITIAL_STATE, actions.failed('GitHub is down'));

        expect(failed).toEqual(FAILED_STATE);

        expect(reducer(failed, actions.reset())).toEqual(INITIAL_STATE);
    });
});
