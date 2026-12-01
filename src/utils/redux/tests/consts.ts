import {RequestStateDto, RequestStatusEnum} from '__types/api/request';

const {Success, Failed} = RequestStatusEnum;

export const DATA: string[] = ['0.7.0', '0.6.0'];

export const PARAMS: Record<string, number> = {page: 2};

export const INITIAL_STATE: RequestStateDto<string[]> = {
    status: null,
    data: null,
    error: null,
};

export const SUCCESS_STATE: RequestStateDto<string[]> = {
    ...INITIAL_STATE,
    status: Success,
    data: DATA,
};

export const FAILED_STATE: RequestStateDto<string[]> = {
    ...INITIAL_STATE,
    status: Failed,
    error: 'GitHub is down',
};
