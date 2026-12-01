import {useSelector} from 'react-redux';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {BaseStore} from '__reducers';
import {updateService} from '__services/updateService';
import {UpdateStageEnum, UpdateStatusDto} from '__types/update/bridgeUpdate';
import {UpdateInstallBlockerEnum} from '__types/update/install';

import {useUpdateSettingsView} from '../useUpdateSettingsView';

import {
    BRIDGE,
    CURRENT_VERSION,
    FAILED_CHECK_STATE,
    FAILED_CHECK_VIEW,
    FAILED_UPDATE_STATE,
    FAILED_UPDATE_VIEW,
    IDLE_CHECK_STATE,
    JUST_REQUESTED_STATE,
    LATEST_VERSION_VIEW,
    NEVER_CHECKED_STATE,
    NEW_ATTEMPT_STATE,
    NEW_ATTEMPT_VIEW,
    NEWER_VERSION_VIEW,
    NO_RESPONSE_VIEW,
    NO_UPDATER_VIEW,
    NOW,
    OLD_ROLLBACK_STATE,
    PREPARING_VIEW,
    ROLLED_BACK_STATE,
    ROLLED_BACK_VIEW,
    RUNNING_STAGE_VIEW,
    RUNNING_STATUS,
    RUNNING_UPDATE_STATE,
    STAGED_STATE,
    STAGED_VIEW,
    STALE_STATUS_STATE,
    STATE,
    UNANSWERED_REQUEST_STATE,
    UNFIT_COMPATIBILITY,
    UNFIT_RELEASE_VIEW,
    UNKNOWN_ERROR_STATE,
    UP_TO_DATE_STATE,
} from './consts';

const {NoUpdater, Incompatible} = UpdateInstallBlockerEnum;

vi.mock('react-redux', () => ({useSelector: vi.fn()}));

vi.mock('__services/updateService', () => ({
    updateService: {
        getInstallBlocker: vi.fn(() => null),
        getCompatibility: vi.fn(() => null),
    },
}));

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => key,
        i18n: {
            language: 'en',
        },
    }),
}));

describe('useUpdateSettingsView', () => {
    beforeAll(() => {
        vi.setSystemTime(NOW);
        vi.stubEnv('APP_VERSION', CURRENT_VERSION);
    });

    afterAll(() => {
        vi.useRealTimers();
        vi.unstubAllEnvs();
    });

    it('offers a newer version found by a check', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STATE));

        expect(useUpdateSettingsView()).toEqual(NEWER_VERSION_VIEW);
    });

    it.each([
        [6, null, true, true],
        [6, 1, true, false],
        [6, null, false, false],
        [5, null, true, false],
    ])('asks to run the installer for bridge %i, stub %s, updater %s: %s', (bridgeVersion, stubVersion, isAvailable, isExpected) => {
        const state: BaseStore = {
            ...STATE,
            update: {
                ...STATE.update,
                bridge: {
                    ...BRIDGE,
                    bridgeVersion,
                    stubVersion,
                    isAvailable,
                },
            },
        };

        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(state));

        expect(useUpdateSettingsView().isInstallerNeeded).toBe(isExpected);
    });

    it('offers a manual download and says why when there is no updater', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STATE));
        vi.mocked(updateService.getInstallBlocker).mockReturnValueOnce(NoUpdater);

        expect(useUpdateSettingsView()).toMatchObject(NO_UPDATER_VIEW);
    });

    it('offers a manual download and says why when the release does not fit', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STATE));
        vi.mocked(updateService.getInstallBlocker).mockReturnValueOnce(Incompatible);

        vi.mocked(updateService.getCompatibility).mockReturnValueOnce(UNFIT_COMPATIBILITY);

        expect(useUpdateSettingsView()).toMatchObject(UNFIT_RELEASE_VIEW);
    });

    it('says the update is being prepared right after the request', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(JUST_REQUESTED_STATE));

        expect(useUpdateSettingsView()).toMatchObject(PREPARING_VIEW);
    });

    it('reports when the bridge does not answer the request', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(UNANSWERED_REQUEST_STATE));

        expect(useUpdateSettingsView()).toMatchObject(NO_RESPONSE_VIEW);
    });

    it('shows the stage of a running update, even a background one', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(RUNNING_UPDATE_STATE));

        expect(useUpdateSettingsView()).toMatchObject(RUNNING_STAGE_VIEW);
    });

    it('offers the update again when a running status stopped changing', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STALE_STATUS_STATE));

        expect(useUpdateSettingsView()).toMatchObject({statusText: null, isUpdateShown: true});
    });

    it('says a downloaded version starts with the next OBS launch and hides the button', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(STAGED_STATE));

        expect(useUpdateSettingsView()).toMatchObject(STAGED_VIEW);
    });

    it('reports a failed update and offers to retry', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(FAILED_UPDATE_STATE));

        expect(useUpdateSettingsView()).toMatchObject(FAILED_UPDATE_VIEW);
    });

    it('says the new version was rolled back and offers to try it again', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(ROLLED_BACK_STATE));

        expect(useUpdateSettingsView()).toMatchObject(ROLLED_BACK_VIEW);
    });

    it('shows the progress of a new attempt instead of the rollback', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(NEW_ATTEMPT_STATE));

        expect(useUpdateSettingsView()).toMatchObject(NEW_ATTEMPT_VIEW);
    });

    it('ignores a rollback of a version that is not newer than the running one', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(OLD_ROLLBACK_STATE));

        expect(useUpdateSettingsView().errorText).toBeNull();
    });

    it('falls back to a general text for an unknown error', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(UNKNOWN_ERROR_STATE));

        expect(useUpdateSettingsView().errorText).toBe('update.errors.unexpected');
    });

    it.each([
        ['the running version', CURRENT_VERSION],
        ['an older version', '0.0.9'],
    ])('ignores a status left from %s', (_name, version) => {
        const status: UpdateStatusDto = {
            ...RUNNING_STATUS,
            version,
            stage: UpdateStageEnum.Failed,
            error: 'network',
        };

        const state: BaseStore = {
            ...STATE,
            update: {
                ...STATE.update,
                bridge: {
                    ...BRIDGE,
                    status,
                },
            },
        };

        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(state));

        expect(useUpdateSettingsView()).toMatchObject({statusText: null, errorText: null});
    });

    it('offers nothing when the running version is the latest', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(UP_TO_DATE_STATE));

        expect(useUpdateSettingsView()).toMatchObject(LATEST_VERSION_VIEW);
    });

    it('says when updates were never checked', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(NEVER_CHECKED_STATE));

        expect(useUpdateSettingsView().lastCheckText).toBe('settings.neverChecked');
    });

    it('marks a failed check', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(FAILED_CHECK_STATE));

        expect(useUpdateSettingsView()).toMatchObject(FAILED_CHECK_VIEW);
    });

    it('shows no result before the first check', () => {
        vi.mocked(useSelector).mockImplementation((selector: (state: BaseStore) => unknown) => selector(IDLE_CHECK_STATE));

        expect(useUpdateSettingsView().checkText).toBeNull();
    });
});
