import {CloseOutlined} from '@ant-design/icons';
import {useTranslation} from 'react-i18next';

import EnhancedButton from '__components/EnhancedButton';

import {Props} from './types';

import style from './style.module.scss';

const CloseCardButton = ({onClose}: Props) => {
    const {t} = useTranslation();

    return (
        <span className={style.close}>
            <EnhancedButton
                buttonProps={{
                    type: 'text',
                    size: 'small',
                    icon: <CloseOutlined/>,
                    'aria-label': t('stats.hideCard'),
                    onClick: onClose,
                }}
                withSpinner={false}
            />
        </span>
    );
};

export default CloseCardButton;
