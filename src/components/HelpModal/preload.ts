import {commonActions} from '__actions';

export function onDispose() {
    commonActions.helpModal.reset();
}
