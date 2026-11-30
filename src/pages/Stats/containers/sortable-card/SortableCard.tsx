import {useSortable, UseSortableArguments} from '@dnd-kit/sortable';
import {CSS} from '@dnd-kit/utilities';
import cn from 'classnames';
import {CSSProperties} from 'react';
import {useSelector} from 'react-redux';

import {settingsHiddenCardsSelector} from '__selectors/settingsSelectors';
import {statsTargetsSelector} from '__selectors/statsSelectors';

import {getVisibleTargets} from '../../utils/getVisibleTargets';
import OutputCard from '../output-card';

import {Props} from './types';

import style from './style.module.scss';

const SortableCard = ({target}: Props) => {
    const targets = useSelector(statsTargetsSelector);
    const hiddenCards = useSelector(settingsHiddenCardsSelector);

    const sortableOptions: UseSortableArguments = {
        id: target.key,
        disabled: getVisibleTargets(targets, hiddenCards).length < 2,
    };

    const {
        setNodeRef,
        setActivatorNodeRef,
        listeners,
        transform,
        transition,
        isDragging,
    } = useSortable(sortableOptions);

    const dragStyle: CSSProperties = {
        transform: CSS.Translate.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            className={cn(style.sortable, {[style.dragging]: isDragging})}
            style={dragStyle}
        >
            <OutputCard
                target={target}
                isDragging={isDragging}
                listeners={listeners}
                setActivatorNodeRef={setActivatorNodeRef}
            />
        </div>
    );
};

export default SortableCard;
