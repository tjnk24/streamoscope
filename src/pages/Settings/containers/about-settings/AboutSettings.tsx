import {QuestionCircleOutlined} from '@ant-design/icons';
import {useTranslation} from 'react-i18next';

import {commonActions} from '__actions';
import EnhancedButton from '__components/EnhancedButton';

const AboutSettings = () => {
    const {t} = useTranslation();

    return (
        <div>
            <EnhancedButton
                buttonProps={{
                    icon: <QuestionCircleOutlined/>,
                    onClick: () => commonActions.helpModal.setData({
                        isVisible: true,
                        statKey: null,
                    }),
                }}
                withSpinner={false}
            >
                {t('help.open')}
            </EnhancedButton>
        </div>
    );
};

export default AboutSettings;
