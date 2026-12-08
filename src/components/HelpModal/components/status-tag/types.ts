export enum HelpStatusEnum {
    Ok = 'ok',
    Warn = 'warn',
    Bad = 'bad',
    Off = 'off',
    Reconnecting = 'reconnecting',
}

interface OwnProps {
    status: HelpStatusEnum;
}

export type Props = OwnProps;
