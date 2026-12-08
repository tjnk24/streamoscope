import {Collapse, ConfigProvider} from 'antd';
import {useTranslation} from 'react-i18next';

import {commonActions} from '__actions';
import EnhancedButton from '__components/EnhancedButton';
import EnhancedModal from '__components/EnhancedModal';

import {HELP_COLLAPSE_THEME} from './consts';
import {useActiveSection} from './hooks/useActiveSection';
import {useItems} from './hooks/useItems';

import style from './style.module.scss';

const HelpModal = () => {
    const {t} = useTranslation();

    const {activeKey, labelRefs, onSectionChange} = useActiveSection();

    const items = useItems(labelRefs);

    const onClose = () => commonActions.helpModal.reset();

    return (
        <EnhancedModal
            className={style.modal}
            classNames={{body: style.body}}
            title={t('help.title')}
            footer={(
                <EnhancedButton
                    buttonProps={{
                        type: 'primary',
                        onClick: onClose,
                    }}
                    withSpinner={false}
                >
                    {t('help.close')}
                </EnhancedButton>
            )}
            onCancel={onClose}
            open
            centered
            width={800}
        >
            <ConfigProvider theme={HELP_COLLAPSE_THEME}>
                <Collapse
                    size="small"
                    activeKey={activeKey ?? undefined}
                    onChange={onSectionChange}
                    items={items}
                    accordion
                />
            </ConfigProvider>
        </EnhancedModal>
    );
};

export default HelpModal;
