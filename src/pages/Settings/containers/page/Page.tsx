import {Collapse, Flex} from 'antd';
import {useTranslation} from 'react-i18next';
import {useSelector} from 'react-redux';

import {SETTINGS_BLOCK_GAP} from '../../consts';
import {helpModalSelector} from '../../selectors/helpModalSelectors';
import AboutSettings from '../about-settings';
import DiagnosticsSettings from '../diagnostics-settings';
import DisplaySettings from '../display-settings';
import HelpModal from '../help-modal';
import PasswordSettings from '../password-settings';
import PortSettings from '../port-settings';
import UpdateSettings from '../update-settings';
import VisibilitySettings from '../visibility-settings';

import {useOpenGroups} from './hooks/useOpenGroups';
import {SettingsGroupEnum} from './types';

import style from './style.module.scss';

const {
    Display,
    Updates,
    Connection,
    Diagnostics,
    About,
} = SettingsGroupEnum;

const Page = () => {
    const {isVisible: isHelpModalVisible} = useSelector(helpModalSelector);

    const {t} = useTranslation();

    const {openGroups, toggleGroup} = useOpenGroups();

    const groups = [
        {
            key: Display,
            label: t('settings.displayTitle'),
            children: (
                <Flex
                    gap={SETTINGS_BLOCK_GAP}
                    vertical
                >
                    <DisplaySettings/>

                    <VisibilitySettings/>
                </Flex>
            ),
        },
        {
            key: Updates,
            label: t('settings.updatesTitle'),
            children: <UpdateSettings/>,
        },
        {
            key: Connection,
            label: t('settings.connectionTitle'),
            children: (
                <Flex
                    gap={SETTINGS_BLOCK_GAP}
                    vertical
                >
                    <PortSettings/>

                    <PasswordSettings/>
                </Flex>
            ),
        },
        {
            key: Diagnostics,
            label: t('settings.diagnosticsTitle'),
            children: <DiagnosticsSettings/>,
        },
        {
            key: About,
            label: t('settings.aboutTitle'),
            children: <AboutSettings/>,
        },
    ];

    return (
        <Flex
            gap="small"
            vertical
        >
            {groups.map(group => (
                <Collapse
                    key={group.key}
                    activeKey={openGroups}
                    onChange={() => toggleGroup(group.key)}
                    size="small"
                    classNames={{body: style.body}}
                    items={[{...group, forceRender: true}]}
                />
            ))}

            {isHelpModalVisible && <HelpModal/>}
        </Flex>
    );
};

export default Page;
