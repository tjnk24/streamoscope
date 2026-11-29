import {HiddenCardDto} from '__types/app/settings';
import {StreamTargetDto} from '__types/targets';

export const getVisibleTargets = (targets: StreamTargetDto[], hiddenCards: HiddenCardDto[]) => {
    const hiddenKeys = hiddenCards.map(({key}) => key);

    return targets.filter(({key}) => !hiddenKeys.includes(key));
};
