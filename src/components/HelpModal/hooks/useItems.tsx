import {CollapseProps, Typography} from 'antd';
import Markdown from 'markdown-to-jsx/react';
import {useTranslation} from 'react-i18next';

import StatList from '__components/StatList';

import ExampleValue from '../components/example-value';
import HelpNote from '../components/help-note';
import {
    HELP_MARKDOWN_OPTIONS,
    HELP_SECTIONS,
    HELP_TEXT_VALUES,
} from '../consts';
import style from '../style.module.scss';
import {LabelRefsDto} from '../types';

import {useStatScroll} from './useStatScroll';

export const useItems = (labelRefs: LabelRefsDto): CollapseProps['items'] => {
    const {t} = useTranslation();

    const statRefs = useStatScroll();

    return HELP_SECTIONS.map(({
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
                        ref={element => {
                            statRefs.current[stat.key] = element;
                        }}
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
};
