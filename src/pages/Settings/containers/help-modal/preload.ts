import {actions} from '../../actions';

export function onDispose() {
    actions.helpModal.reset();
}
