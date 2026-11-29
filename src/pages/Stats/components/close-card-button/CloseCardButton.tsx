import {CloseOutlined} from '@ant-design/icons';
import {useTranslation} from 'react-i18next';

import EnhancedButton from '__components/EnhancedButton';

import {Props} from './types';

import style from './style.module.scss';

const CloseCardButton = ({onClose}: Props) => {
    const {t} = useTranslation();

    return (
        <EnhancedButton
            buttonProps={{
                className: style.close,
                type: 'text',
                size: 'small',
                icon: <CloseOutlined/>,
                'aria-label': t('stats.hideCard'),
                onClick: onClose,
            }}
            withSpinner={false}
        />
    );
};

export default CloseCardButton;
