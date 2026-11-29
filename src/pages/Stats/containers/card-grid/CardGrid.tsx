import {
    closestCenter,
    DndContext,
    DragEndEvent,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {rectSortingStrategy, SortableContext} from '@dnd-kit/sortable';
import cn from 'classnames';
import {useSelector} from 'react-redux';

import {commonActions} from '__actions';
import {
    settingsCardOrderSelector,
    settingsHiddenCardsSelector,
    settingsHiddenOutputStatsSelector,
} from '__selectors/settingsSelectors';
import {statsTargetsSelector} from '__selectors/statsSelectors';
import {obsConnectionService} from '__services/obsConnectionService';
import {OutputStatKeyEnum} from '__types/stats/statKeys';

import {CARD_DRAG_ACCESSIBILITY, CARD_POINTER_SENSOR_OPTIONS} from '../../consts';
import {getVisibleTargets} from '../../utils/getVisibleTargets';
import SortableCard from '../sortable-card';

import {expandLegacyCardKeys} from './utils/expandLegacyCardKeys';
import {moveCardKey} from './utils/moveCardKey';
import {sortTargets} from './utils/sortTargets';

import style from './style.module.scss';

const CardGrid = () => {
    const targets = useSelector(statsTargetsSelector);
    const cardOrder = useSelector(settingsCardOrderSelector);
    const hiddenOutputStats = useSelector(settingsHiddenOutputStatsSelector);
    const hiddenCards = useSelector(settingsHiddenCardsSelector);

    const pointerSensor = useSensor(PointerSensor, CARD_POINTER_SENSOR_OPTIONS);

    const sensors = useSensors(pointerSensor);

    const expandedCardOrder = expandLegacyCardKeys(cardOrder, targets);

    const sortedTargets = sortTargets(getVisibleTargets(targets, hiddenCards), expandedCardOrder);

    const cardKeys = sortedTargets.map(({key}) => key);

    const isCompact = hiddenOutputStats.includes(OutputStatKeyEnum.Bitrate);

    const onDragEnd = ({active, over}: DragEndEvent) => {
        obsConnectionService.resumeView();

        if (!over || active.id === over.id) {
            return;
        }

        const newOrder = moveCardKey(expandedCardOrder, cardKeys, String(active.id), String(over.id));

        commonActions.settings.setCardOrder(newOrder);
    };

    if (sortedTargets.length === 0) {
        return null;
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            accessibility={CARD_DRAG_ACCESSIBILITY}
            onDragStart={obsConnectionService.pauseView}
            onDragEnd={onDragEnd}
            onDragCancel={obsConnectionService.resumeView}
        >
            <SortableContext
                items={cardKeys}
                strategy={rectSortingStrategy}
            >
                <div className={cn(style.cards, {[style.compact]: isCompact})}>
                    {sortedTargets.map(target => (
                        <SortableCard
                            key={target.key}
                            target={target}
                        />
                    ))}
                </div>
            </SortableContext>
        </DndContext>
    );
};

export default CardGrid;
