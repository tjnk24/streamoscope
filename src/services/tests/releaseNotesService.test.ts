import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {commonActions} from '__actions';
import {releaseNotesLoader} from '__loaders/releaseNotesLoader';
import {journalService} from '__services/journal/journalService';
import {JournalLevelEnum} from '__types/journal';

import {releaseNotesService} from '../releaseNotesService';

import {
    CURRENT_VERSION,
    NEWER_RELEASE_URL,
    NEWER_VERSIONS_MODAL_DATA,
    RELEASES_QUERY,
    RUNNING_VERSION_MODAL_DATA,
} from './consts';

const {Info} = JournalLevelEnum;

vi.mock('__loaders/releaseNotesLoader', () => ({releaseNotesLoader: vi.fn()}));

vi.mock('__actions', () => ({
    commonActions: {
        releaseNotesModal: {
            setData: vi.fn(),
        },
    },
}));

vi.mock('__services/journal/journalService', () => ({
    journalService: {
        log: vi.fn(),
    },
}));

describe('releaseNotesService', () => {
    afterEach(() => {
        vi.clearAllMocks();
        vi.unstubAllEnvs();
    });

    it('loads the last 30 releases', async () => {
        await releaseNotesService.handleRequest();

        expect(releaseNotesLoader).toHaveBeenCalledWith(RELEASES_QUERY);
    });

    it('opens the notes of the running version with its release page', () => {
        vi.stubEnv('APP_VERSION', CURRENT_VERSION);

        releaseNotesService.openCurrent();

        expect(commonActions.releaseNotesModal.setData).toHaveBeenCalledWith(RUNNING_VERSION_MODAL_DATA);
        expect(journalService.log).toHaveBeenCalledWith(Info, 'user', 'opened the release notes current');
    });

    it('opens the notes of the newer versions with the given release page', () => {
        releaseNotesService.openNewer(NEWER_RELEASE_URL);

        expect(commonActions.releaseNotesModal.setData).toHaveBeenCalledWith(NEWER_VERSIONS_MODAL_DATA);
        expect(journalService.log).toHaveBeenCalledWith(Info, 'user', 'opened the release notes newer');
    });
});
