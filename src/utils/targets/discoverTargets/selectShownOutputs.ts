import {BridgeConfiguredTargetDto, MeasuredBridgeOutputDto} from '__types/bridge';
import {getOutputKey} from '__utils/bridge/getOutputKey';

export const selectShownOutputs = (measured: MeasuredBridgeOutputDto[], configured: BridgeConfiguredTargetDto[], areTargetsKnown: boolean) => {
    const shownOutputs = areTargetsKnown ? measured.filter(({stats}) => stats.isActive) : measured;
    const shownKeys = new Set(shownOutputs.map(getOutputKey));
    const waitingTargets = configured.filter(target => !shownKeys.has(getOutputKey(target)));

    return [...shownOutputs, ...waitingTargets];
};
