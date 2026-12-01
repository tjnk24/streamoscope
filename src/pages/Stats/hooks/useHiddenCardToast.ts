import {useTranslation} from 'react-i18next';

import {useActionToast} from '__components/ActionToast';
import {ActionToastDto} from '__types/app/actionToast';

import {HIDDEN_CARD_TOAST} from '../consts';

export const useHiddenCardToast = () => {
    const {t} = useTranslation();

    const showActionToast = useActionToast(HIDDEN_CARD_TOAST);

    return (onRestore: () => void) => {
        const hiddenCardToast: ActionToastDto = {
            text: t('stats.cardHidden'),
            actionLabel: t('stats.restoreCard'),
            onAction: onRestore,
            closeLabel: null,
        };

        showActionToast(hiddenCardToast);
    };
};
