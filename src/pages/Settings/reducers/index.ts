import {injectSlices} from '__utils/redux/injectSlices';

import helpModalSlice from './helpModalReducer';

export const injectedSlices = injectSlices({
    helpModal: helpModalSlice,
});
