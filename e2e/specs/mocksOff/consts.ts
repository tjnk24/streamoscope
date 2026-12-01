import type {DockOptionsDto} from '__e2e/types';

const REFUSED_OBS_CONNECTION_ERROR = /^WebSocket connection to 'ws:\/\/127\.0\.0\.1:4455\/' failed/;

export const CONSOLE_ERROR_OPTIONS: DockOptionsDto = {
    expectedConsoleError: REFUSED_OBS_CONNECTION_ERROR,
};
