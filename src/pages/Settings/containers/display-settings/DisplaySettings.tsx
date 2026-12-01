import {BgColorsOutlined, GlobalOutlined} from '@ant-design/icons';
import {Flex} from 'antd';
import {useTranslation} from 'react-i18next';
import {useSelector} from 'react-redux';

import {commonActions} from '__actions';
import {settingsLanguageSelector, settingsThemeModeSelector} from '__selectors/settingsSelectors';
import {languageService} from '__services/languageService';
import {LanguageEnum} from '__types/i18n/language';
import {ThemeModeEnum} from '__types/theme';

import LabeledSelect from '../../components/labeled-select';

import {LANGUAGE_OPTIONS, THEME_MODE_TEXTS} from './consts';

const DisplaySettings = () => {
    const language = useSelector(settingsLanguageSelector);
    const themeMode = useSelector(settingsThemeModeSelector);

    const {t} = useTranslation();

    const themeModeOptions = Object.values(ThemeModeEnum).map(mode => ({
        value: mode,
        label: t(THEME_MODE_TEXTS[mode]),
    }));

    return (
        <Flex
            gap="large"
            wrap
        >
            <LabeledSelect<LanguageEnum>
                icon={GlobalOutlined}
                label={t('settings.languageLabel')}
                value={languageService.resolveLanguage(language)}
                options={LANGUAGE_OPTIONS}
                onChange={languageService.setLanguage}
            />

            <LabeledSelect<ThemeModeEnum>
                icon={BgColorsOutlined}
                label={t('settings.themeLabel')}
                value={themeMode}
                options={themeModeOptions}
                onChange={commonActions.settings.setThemeMode}
            />
        </Flex>
    );
};

export default DisplaySettings;
