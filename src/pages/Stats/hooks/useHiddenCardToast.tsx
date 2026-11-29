import {
    App,
    Flex,
    MessageArgsProps,
} from 'antd';
import {useTranslation} from 'react-i18next';

import EnhancedButton from '__components/EnhancedButton';

import {HIDDEN_CARD_TOAST_DURATION_SEC, HIDDEN_CARD_TOAST_KEY} from '../consts';

export const useHiddenCardToast = () => {
    const {message} = App.useApp();

    const {t} = useTranslation();

    return (onRestore: () => void) => {
        const onRestoreClick = () => {
            message.destroy(HIDDEN_CARD_TOAST_KEY);

            onRestore();
        };

        const hiddenCardToast: MessageArgsProps = {
            key: HIDDEN_CARD_TOAST_KEY,
            type: 'info',
            content: (
                <Flex
                    align="center"
                    gap={14}
                    wrap
                >
                    {t('stats.cardHidden')}

                    <EnhancedButton
                        buttonProps={{
                            type: 'link',
                            size: 'small',
                            onClick: onRestoreClick,
                        }}
                        withSpinner={false}
                    >
                        {t('stats.restoreCard')}
                    </EnhancedButton>
                </Flex>
            ),
            duration: HIDDEN_CARD_TOAST_DURATION_SEC,
        };

        void message.open(hiddenCardToast);
    };
};
