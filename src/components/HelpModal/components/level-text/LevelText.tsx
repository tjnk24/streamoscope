import cn from 'classnames';

import {LEVEL_CLASS_NAMES} from '__components/StatList';

import {Props} from './types';

import style from './style.module.scss';

const LevelText = ({level, children}: Props) => (
    <strong className={cn(style.text, LEVEL_CLASS_NAMES[level])}>
        {children}
    </strong>
);

export default LevelText;
