import {
    afterEach,
    beforeEach,
    vi,
} from 'vitest';

import {journalService} from '__services/journal/journalService';

export const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
    fetchMock.mockReset();
    vi.mocked(journalService.log).mockClear();
    vi.unstubAllGlobals();
});
