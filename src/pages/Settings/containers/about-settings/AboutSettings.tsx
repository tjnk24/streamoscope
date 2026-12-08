import {QuestionCircleOutlined} from '@ant-design/icons';
import {useTranslation} from 'react-i18next';

import EnhancedButton from '__components/EnhancedButton';

import {actions} from '../../actions';

const AboutSettings = () => {
    const {t} = useTranslation();

    return (
        <div>
            <EnhancedButton
                buttonProps={{
                    icon: <QuestionCircleOutlined/>,
                    onClick: () => actions.helpModal.setData({isVisible: true}),
                }}
                withSpinner={false}
            >
                {t('help.open')}
            </EnhancedButton>
        </div>
    );
};

export default AboutSettings;
