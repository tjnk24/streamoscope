import {GraphPointDto} from '__types/stats/views';

export const splitGraphLines = (points: GraphPointDto[]) => points.reduce<GraphPointDto[][]>(
    (lines, point) => {
        const lastLine = lines.at(-1);

        if (!lastLine || point.isLineStart) {
            return [...lines, [point]];
        }

        lastLine.push(point);

        return lines;
    },
    [],
);
