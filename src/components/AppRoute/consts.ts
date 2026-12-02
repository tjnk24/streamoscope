import {ConnectionStatusEnum} from '__types/connection/ConnectionStatusEnum';

const {
    Connecting,
    Closed,
    NeedPassword,
    WrongPassword,
} = ConnectionStatusEnum;

export const PASSWORD_STATUSES: ConnectionStatusEnum[] = [NeedPassword, WrongPassword];

export const PASSWORD_PAGE_STATUSES: ConnectionStatusEnum[] = [
    ...PASSWORD_STATUSES,
    Connecting,
    Closed,
];
