import {setTimeout as sleep} from 'node:timers/promises';

import {
    CARD_TEXTS_EXPRESSION,
    CARD_WATCH_MS,
    POLL_INTERVAL_MS,
} from '../../../consts.ts';
import {evaluateInDock} from '../../../dock/evaluateInDock.ts';

export const watchCardCounts = async () => {
    const deadline = Date.now() + CARD_WATCH_MS;
    const cardCounts = new Set<number>();

    while (Date.now() < deadline) {
        const cardTexts = await evaluateInDock<string[]>(CARD_TEXTS_EXPRESSION);
        cardCounts.add(cardTexts.length);

        await sleep(POLL_INTERVAL_MS);
    }

    return [...cardCounts].join(', ');
};
