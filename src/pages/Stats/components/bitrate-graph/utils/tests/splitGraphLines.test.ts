import {
    describe,
    expect,
    it,
} from 'vitest';

import {splitGraphLines} from '../splitGraphLines';

import {LINES_AROUND_GAP, POINTS_WITH_GAP} from './consts';

describe('splitGraphLines', () => {
    it('breaks the line where the connection to OBS was lost', () => {
        expect(splitGraphLines(POINTS_WITH_GAP)).toEqual(LINES_AROUND_GAP);
    });

    it('gives no lines for an empty graph', () => {
        expect(splitGraphLines([])).toEqual([]);
    });
});
