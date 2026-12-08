import {LagViewDto} from '__types/stats/views';

export enum ExampleValueKindEnum {
    Frames = 'frames',
    RecentFrames = 'recentFrames',
    Congestion = 'congestion',
    Lag = 'lag',
    Fps = 'fps',
    Milliseconds = 'milliseconds',
    Percent = 'percent',
}

export type ExampleValueDto =
    | {
        kind: ExampleValueKindEnum.Frames | ExampleValueKindEnum.RecentFrames;
        dropped: number;
        total: number;
    }
    | {
        kind: ExampleValueKindEnum.Congestion;
        share: number;
    }
    | {
        kind: ExampleValueKindEnum.Lag;
        lag: LagViewDto;
    }
    | {
        kind: ExampleValueKindEnum.Fps | ExampleValueKindEnum.Milliseconds | ExampleValueKindEnum.Percent;
        amount: number;
    };

interface OwnProps {
    value: ExampleValueDto;
}

export type Props = OwnProps;
