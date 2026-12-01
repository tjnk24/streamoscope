import {
    Checkbox,
    Flex,
    Typography,
} from 'antd';
import difference from 'lodash/difference';
import isEqual from 'lodash/isEqual';
import pick from 'lodash/pick';
import {Fragment} from 'react';
import {useTranslation} from 'react-i18next';
import {useSelector} from 'react-redux';

import {commonActions} from '__actions';
import EnhancedButton from '__components/EnhancedButton';
import EnhancedText from '__components/EnhancedText';
import {settingsSelector} from '__selectors/settingsSelectors';
import {GeneralStatKeyEnum, OutputStatKeyEnum} from '__types/stats/statKeys';
import {DEFAULT_SETTINGS, VISIBILITY_SETTING_KEYS} from '__utils/consts';
import {getTargetTitle} from '__utils/targets/getTargetTitle';

import SwitchField from '../../components/switch-field';
import {SETTINGS_BLOCK_GAP} from '../../consts';

import {GENERAL_STAT_OPTIONS, OUTPUT_STAT_OPTIONS} from './consts';

import style from './style.module.scss';

const VisibilitySettings = () => {
    const settings = useSelector(settingsSelector);

    const {t} = useTranslation();

    const {
        isShowOutputCards,
        isShowGeneralCard,
        hiddenOutputStats,
        hiddenGeneralStats,
        hiddenCards,
    } = settings;

    const defaultVisibility = pick(DEFAULT_SETTINGS, VISIBILITY_SETTING_KEYS);

    const isVisibilityDefault = isEqual(pick(settings, VISIBILITY_SETTING_KEYS), defaultVisibility);

    const outputStatKeys = Object.values(OutputStatKeyEnum);

    const generalStatKeys = Object.values(GeneralStatKeyEnum);

    const outputOptions = OUTPUT_STAT_OPTIONS.map(({value, labelKey}) => ({value, label: t(labelKey)}));

    const generalOptions = GENERAL_STAT_OPTIONS.map(({value, labelKey}) => ({value, label: t(labelKey)}));

    const onOutputStatsChange = (shownStats: OutputStatKeyEnum[]) => {
        commonActions.settings.setHiddenOutputStats(difference(outputStatKeys, shownStats));
    };

    const onGeneralStatsChange = (shownStats: GeneralStatKeyEnum[]) => {
        commonActions.settings.setHiddenGeneralStats(difference(generalStatKeys, shownStats));
    };

    return (
        <Flex
            gap={SETTINGS_BLOCK_GAP}
            align="flex-start"
            vertical
        >
            <Flex
                gap={`14px ${SETTINGS_BLOCK_GAP}px`}
                wrap
            >
                <Flex
                    gap={14}
                    vertical
                >
                    <SwitchField
                        label={t('settings.outputCards')}
                        checked={isShowOutputCards}
                        onChange={commonActions.settings.setIsShowOutputCards}
                    />

                    {isShowOutputCards && (
                        <Checkbox.Group<OutputStatKeyEnum>
                            className={style.statOptions}
                            value={difference(outputStatKeys, hiddenOutputStats)}
                            options={outputOptions}
                            onChange={onOutputStatsChange}
                        />
                    )}

                    {isShowOutputCards && hiddenCards.length > 0 && (
                        <Flex
                            gap="small"
                            vertical
                        >
                            <Typography.Text type="secondary">
                                {t('settings.hiddenCards')}
                            </Typography.Text>

                            <div className={style.hiddenCards}>
                                {hiddenCards.map(({key, title, targetTitle, origin}) => (
                                    <Fragment key={key}>
                                        <Flex
                                            className={style.hiddenCardTitle}
                                            align="center"
                                            gap={6}
                                        >
                                            <EnhancedText>
                                                {getTargetTitle(title, origin, t)}
                                            </EnhancedText>

                                            {targetTitle && (
                                                <EnhancedText type="secondary">
                                                    {targetTitle}
                                                </EnhancedText>
                                            )}
                                        </Flex>

                                        <EnhancedButton
                                            buttonProps={{
                                                type: 'link',
                                                size: 'small',
                                                onClick: () => commonActions.settings.showCard(key),
                                            }}
                                            withSpinner={false}
                                        >
                                            {t('stats.restoreCard')}
                                        </EnhancedButton>
                                    </Fragment>
                                ))}
                            </div>
                        </Flex>
                    )}
                </Flex>

                <Flex
                    gap={14}
                    vertical
                >
                    <SwitchField
                        label={t('settings.generalCard')}
                        checked={isShowGeneralCard}
                        onChange={commonActions.settings.setIsShowGeneralCard}
                    />

                    {isShowGeneralCard && (
                        <Checkbox.Group<GeneralStatKeyEnum>
                            className={style.statOptions}
                            value={difference(generalStatKeys, hiddenGeneralStats)}
                            options={generalOptions}
                            onChange={onGeneralStatsChange}
                        />
                    )}
                </Flex>
            </Flex>

            <EnhancedButton
                buttonProps={{
                    disabled: isVisibilityDefault,
                    onClick: () => commonActions.settings.resetVisibility(),
                }}
                withSpinner={false}
            >
                {t('settings.resetVisibility')}
            </EnhancedButton>
        </Flex>
    );
};

export default VisibilitySettings;
