import type {ReleaseNotesModalReducer} from '__reducers/releaseNotesModalReducer';
import {GithubReleasesQueryDto} from '__types/update/release';
import {ReleaseNotesModeEnum} from '__types/update/ReleaseNotesModeEnum';

const {Current, Newer} = ReleaseNotesModeEnum;

export const RELEASES_QUERY: GithubReleasesQueryDto = {per_page: 30};

export const CURRENT_VERSION = '0.9.0';

const CURRENT_RELEASE_URL = 'https://github.com/tjnk24/streamoscope/releases/tag/v0.9.0';

export const NEWER_RELEASE_URL = 'https://github.com/tjnk24/streamoscope/releases/tag/v0.9.1';

export const RUNNING_VERSION_MODAL_DATA: ReleaseNotesModalReducer = {
    isVisible: true,
    mode: Current,
    url: CURRENT_RELEASE_URL,
};

export const NEWER_VERSIONS_MODAL_DATA: ReleaseNotesModalReducer = {
    isVisible: true,
    mode: Newer,
    url: NEWER_RELEASE_URL,
};
