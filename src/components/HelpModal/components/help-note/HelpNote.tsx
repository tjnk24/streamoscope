import {Alert} from 'antd';
import Markdown from 'markdown-to-jsx/react';

import {HELP_MARKDOWN_OPTIONS} from '../../consts';

import {Props} from './types';

import style from './style.module.scss';

const HelpNote = ({text}: Props) => (
    <Alert
        className={style.note}
        type="info"
        title={(
            <Markdown options={HELP_MARKDOWN_OPTIONS}>
                {text}
            </Markdown>
        )}
    />
);

export default HelpNote;
