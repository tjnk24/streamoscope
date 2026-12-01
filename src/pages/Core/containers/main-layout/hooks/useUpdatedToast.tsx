import {useEffect} from 'react';
import {useTranslation} from 'react-i18next';
import {useSelector} from 'react-redux';

import {commonActions} from '__actions';
import {useActionToast} from '__components/ActionToast';
import {connectionStatusSelector} from '__selectors/connectionSelectors';
import {settingsIsMockEnabledSelector, settingsLastNotifiedVersionSelector} from '__selectors/settingsSelectors';
import {releaseNotesService} from '__services/releaseNotesService';
import {ActionToastDto} from '__types/app/actionToast';
import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';

import {UPDATED_TOAST} from '../consts';

export const useUpdatedToast = () => {
    const status = useSelector(connectionStatusSelector);
    const lastNotifiedVersion = useSelector(settingsLastNotifiedVersionSelector);
    const isMockEnabled = useSelector(settingsIsMockEnabledSelector);

    const {t} = useTranslation();

    const showActionToast = useActionToast(UPDATED_TOAST);

    const isToastDue = status === ConnectionStatusEnum.Identified && (isMockEnabled || lastNotifiedVersion !== process.env.APP_VERSION);

    useEffect(() => {
        if (!isToastDue) {
            return;
        }

        commonActions.settings.setLastNotifiedVersion(process.env.APP_VERSION);

        const updatedToast: ActionToastDto = {
            text: t('update.updated', {version: process.env.APP_VERSION}),
            actionLabel: t('update.whatsNewQuestion'),
            onAction: releaseNotesService.openCurrent,
            closeLabel: t('update.closeToast'),
        };

        showActionToast(updatedToast);
    }, [isToastDue, showActionToast, t]);
};
