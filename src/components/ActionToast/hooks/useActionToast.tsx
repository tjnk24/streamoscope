import {CloseOutlined} from '@ant-design/icons';
import {
    App,
    Flex,
    MessageArgsProps,
} from 'antd';
import {useCallback} from 'react';

import EnhancedButton from '__components/EnhancedButton';
import {ActionToastDto, ActionToastOptionsDto} from '__types/app/actionToast';

export const useActionToast = ({key, type, duration}: ActionToastOptionsDto) => {
    const {message} = App.useApp();

    return useCallback(({text, actionLabel, onAction, closeLabel}: ActionToastDto) => {
        const onActionClick = () => {
            message.destroy(key);

            onAction();
        };

        const actionContent = (
            <Flex
                align="center"
                gap={14}
                wrap
            >
                {text}

                <EnhancedButton
                    buttonProps={{
                        type: 'link',
                        size: 'small',
                        onClick: onActionClick,
                    }}
                    withSpinner={false}
                >
                    {actionLabel}
                </EnhancedButton>
            </Flex>
        );

        const content = closeLabel === null
            ? actionContent
            : (
                <Flex
                    align="center"
                    gap={14}
                >
                    {actionContent}

                    <EnhancedButton
                        buttonProps={{
                            type: 'text',
                            size: 'small',
                            icon: <CloseOutlined/>,
                            'aria-label': closeLabel,
                            onClick: () => message.destroy(key),
                        }}
                        withSpinner={false}
                    />
                </Flex>
            );

        const actionToast: MessageArgsProps = {
            key,
            type,
            content,
            duration,
        };

        void message.open(actionToast);
    }, [message, key, type, duration]);
};
