import {
    Collapse,
    ConfigProvider,
    Typography,
} from 'antd';
import Markdown from 'markdown-to-jsx/react';
import {useTranslation} from 'react-i18next';

import EnhancedButton from '__components/EnhancedButton';
import EnhancedModal from '__components/EnhancedModal';
import StatList from '__components/StatList';

import {actions} from '../../actions';

import ExampleValue from './components/example-value';
import HelpNote from './components/help-note';
import {
    HELP_COLLAPSE_THEME,
    HELP_MARKDOWN_OPTIONS,
    HELP_SECTIONS,
    HELP_TEXT_VALUES,
} from './consts';
import {useActiveSection} from './hooks/useActiveSection';

import style from './style.module.scss';

const HelpModal = () => {
    const {t} = useTranslation();

    const {activeKey, labelRefs, onSectionChange} = useActiveSection();

    const items = HELP_SECTIONS.map(({
        key,
        titleKey,
        textKey,
        noteKey,
        stats,
    }) => ({
        key,
        label: (
            <span
                ref={element => {
                    labelRefs.current[key] = element;
                }}
            >
                {t(titleKey)}
            </span>
        ),
        children: (
            <>
                <Typography className={style.text}>
                    <Markdown options={HELP_MARKDOWN_OPTIONS}>
                        {t(textKey, HELP_TEXT_VALUES)}
                    </Markdown>
                </Typography>

                {noteKey && <HelpNote text={t(noteKey, HELP_TEXT_VALUES)}/>}

                {stats?.map(stat => (
                    <div
                        key={stat.key}
                        className={style.stat}
                    >
                        <Typography.Title
                            className={style.statTitle}
                            level={5}
                        >
                            {t(stat.titleKey)}
                        </Typography.Title>

                        <Typography className={style.text}>
                            <Markdown options={HELP_MARKDOWN_OPTIONS}>
                                {t(stat.textKey, HELP_TEXT_VALUES)}
                            </Markdown>
                        </Typography>

                        {stat.noteKey && <HelpNote text={t(stat.noteKey, HELP_TEXT_VALUES)}/>}

                        {stat.examples && (
                            <div className={style.examples}>
                                <StatList
                                    items={stat.examples.map(({rating, level, value}) => ({
                                        key: rating,
                                        label: t(`help.ratings.${rating}`),
                                        level,
                                        value: <ExampleValue value={value}/>,
                                    }))}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </>
        ),
    }));

    const onClose = () => actions.helpModal.reset();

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
