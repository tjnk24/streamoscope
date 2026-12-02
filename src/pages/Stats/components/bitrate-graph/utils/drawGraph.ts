import {GRAPH_SPAN_SEC} from '__utils/consts';

import {GRAPH_FILL_ALPHA, GRAPH_HEADROOM} from '../consts';
import {DrawGraphParams} from '../types';

import {splitGraphLines} from './splitGraphLines';

export const drawGraph = ({
    canvas,
    width,
    height,
    points,
    now,
    color,
    baselineColor,
}: DrawGraphParams) => {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);

    const context = canvas.getContext('2d');

    if (!context) {
        return;
    }

    context.setTransform(
        ratio,
        0,
        0,
        ratio,
        0,
        0,
    );

    context.clearRect(0, 0, width, height);
    context.fillStyle = baselineColor;
    context.fillRect(0, height - 1, width, 1);

    if (points.length < 2) {
        return;
    }

    const spanMs = GRAPH_SPAN_SEC * 1000;
    const max = (Math.max(...points.map(({kbps}) => kbps)) * GRAPH_HEADROOM) || 1;
    const getX = (time: number) => width - (((now - time) / spanMs) * width);
    const getY = (kbps: number) => height - 1 - ((kbps / max) * (height - 3));

    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineWidth = 1.5;

    splitGraphLines(points).forEach(line => {
        if (line.length < 2) {
            return;
        }

        context.beginPath();

        line.forEach(({time, kbps}, index) => {
            if (index === 0) {
                context.moveTo(getX(time), getY(kbps));
            } else {
                context.lineTo(getX(time), getY(kbps));
            }
        });

        context.stroke();

        context.lineTo(getX(line[line.length - 1].time), height);
        context.lineTo(getX(line[0].time), height);
        context.closePath();
        context.globalAlpha = GRAPH_FILL_ALPHA;
        context.fill();
        context.globalAlpha = 1;
    });
};
