import {
    describe,
    expect,
    it,
} from 'vitest';

import {getConfiguredTargets} from '../getConfiguredTargets';

import {
    BRIDGE_DATA_WITHOUT_TARGETS,
    CONFIGURED_BRIDGE_DATA,
    INCOMPLETE_BRIDGE_DATA,
} from './consts';

describe('getConfiguredTargets', () => {
    it('takes the targets the bridge knows before they start and drops repeated fingerprints', () => {
        expect(getConfiguredTargets(CONFIGURED_BRIDGE_DATA).map(({id}) => id)).toEqual(['b7c20e11', '5d1e88b0']);
    });

    it('takes nothing without the bridge or from a bridge before 8', () => {
        expect(getConfiguredTargets(null)).toEqual([]);
        expect(getConfiguredTargets(BRIDGE_DATA_WITHOUT_TARGETS)).toEqual([]);
    });

    it('skips a record without a fingerprint or a server', () => {
        const bridgeData = JSON.parse(JSON.stringify(INCOMPLETE_BRIDGE_DATA));

        expect(getConfiguredTargets(bridgeData).map(({id}) => id)).toEqual(['b7c20e11']);
    });
});
