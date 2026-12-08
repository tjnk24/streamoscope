import {combineSlices} from '@reduxjs/toolkit';

import connectionSlice, {ConnectionReducer} from './connectionReducer';
import helpModalSlice, {HelpModalReducer} from './helpModalReducer';
import releaseNotesModalSlice, {ReleaseNotesModalReducer} from './releaseNotesModalReducer';
import releaseNotesSlice, {ReleaseNotesReducer} from './releaseNotesReducer';
import settingsSlice, {SettingsReducer} from './settingsReducer';
import statsSlice, {StatsReducer} from './statsReducer';
import updateSlice, {UpdateReducer} from './updateReducer';

export type BaseStore = {
    connection: ConnectionReducer;
    stats: StatsReducer;
    settings: SettingsReducer;
    update: UpdateReducer;
    releaseNotes: ReleaseNotesReducer;
    releaseNotesModal: ReleaseNotesModalReducer;
    helpModal: HelpModalReducer;
};

const reducers = {
    connection: connectionSlice.reducer,
    stats: statsSlice.reducer,
    settings: settingsSlice.reducer,
    update: updateSlice.reducer,
    releaseNotes: releaseNotesSlice.reducer,
    releaseNotesModal: releaseNotesModalSlice.reducer,
    helpModal: helpModalSlice.reducer,
};

export const rootReducer = combineSlices(reducers);

export const commonSlices = {
    connection: connectionSlice,
    stats: statsSlice,
    settings: settingsSlice,
    update: updateSlice,
    releaseNotes: releaseNotesSlice,
    releaseNotesModal: releaseNotesModalSlice,
    helpModal: helpModalSlice,
};
