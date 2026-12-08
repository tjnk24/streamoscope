import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import type {Nullable} from 'infrastructure/common';

import {StatKey} from '__types/stats/statKeys';

export type HelpModalReducer = {
    isVisible: boolean;
    statKey: Nullable<StatKey>;
};

const initialState: HelpModalReducer = {
    isVisible: false,
    statKey: null,
};

const slice = createSlice({
    name: 'helpModal',
    initialState,
    reducers: {
        setData: (_state, {payload}: PayloadAction<HelpModalReducer>) => payload,
        reset: () => initialState,
    },
});

export default slice;
