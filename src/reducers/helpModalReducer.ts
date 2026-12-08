import {createSlice, PayloadAction} from '@reduxjs/toolkit';

export type HelpModalReducer = {
    isVisible: boolean;
};

const initialState: HelpModalReducer = {
    isVisible: false,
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
