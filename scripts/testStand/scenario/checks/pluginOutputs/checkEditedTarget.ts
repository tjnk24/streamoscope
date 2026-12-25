import {
    CARD_BITRATES_EXPRESSION,
    CARD_TEXTS_EXPRESSION,
    CONNECTION_WAIT_MS,
    DOCK_SHARED_KEY_WARNING_TEXT,
    MULTI_RTMP_CONFIG,
    MULTI_RTMP_EDITED_TARGET_TITLE,
    MULTI_RTMP_ENABLED_TARGETS,
    MULTI_RTMP_NEW_ADDRESS_CONFIG,
    MULTI_RTMP_SAME_KEY_CONFIG,
    MULTI_RTMP_SWITCHED_OFF_CONFIG,
    STREAM_WAIT_MS,
} from '../../../consts.ts';
import {evaluateInDock} from '../../../dock/evaluateInDock.ts';
import {getDockText} from '../../../dock/getDockText.ts';
import {sendObsRequest} from '../../../obs/sendObsRequest.ts';
import {waitFor} from '../../../processes/waitFor.ts';
import {checkStep} from '../checkStep.ts';

import {countReadyPluginPaths} from './countReadyPluginPaths.ts';
import {saveMultiRtmpConfig} from './saveMultiRtmpConfig.ts';
import {watchCardCounts} from './watchCardCounts.ts';

export const checkEditedTarget = async () => {
    const targetCount = MULTI_RTMP_ENABLED_TARGETS.length;
    const cardCount = targetCount + 1;

    await sendObsRequest('StartStream');
    await waitFor('the outputs named multi-output to start again', async () => await countReadyPluginPaths() === targetCount, STREAM_WAIT_MS);
    await waitFor('a bitrate in each card', async () => (await evaluateInDock<number[]>(CARD_BITRATES_EXPRESSION)).length === cardCount, STREAM_WAIT_MS);

    await saveMultiRtmpConfig(MULTI_RTMP_NEW_ADDRESS_CONFIG);
    checkStep('a new address of a running target adds no card', await watchCardCounts(), String(cardCount));
    checkStep('each card still has its bitrate', (await evaluateInDock<number[]>(CARD_BITRATES_EXPRESSION)).length, cardCount);

    const editedCardTexts = await evaluateInDock<string[]>(CARD_TEXTS_EXPRESSION);
    const editedCards = editedCardTexts.filter(text => text.includes(MULTI_RTMP_EDITED_TARGET_TITLE));
    checkStep('the running target keeps its name on one card', editedCards.length, 1);

    await saveMultiRtmpConfig(MULTI_RTMP_SWITCHED_OFF_CONFIG);
    checkStep('a switched off target keeps its card while it still runs', await watchCardCounts(), String(cardCount));

    await sendObsRequest('StopStream');
    await waitFor('the outputs named multi-output to stop', async () => await countReadyPluginPaths() === 0, STREAM_WAIT_MS);
    await waitFor('the card of the switched off target to go away', async () => (await evaluateInDock<string[]>(CARD_TEXTS_EXPRESSION)).length === cardCount - 1, CONNECTION_WAIT_MS);
    console.log('ok   the card of a switched off target goes away once it stops');

    await saveMultiRtmpConfig(MULTI_RTMP_CONFIG);
    await waitFor('the card of the target switched on again', async () => (await getDockText()).includes(MULTI_RTMP_EDITED_TARGET_TITLE), CONNECTION_WAIT_MS);
    checkStep('a target switched on again gets one card', await watchCardCounts(), String(cardCount));

    await saveMultiRtmpConfig(MULTI_RTMP_SAME_KEY_CONFIG);
    await waitFor('a warning about two targets with one stream key', async () => {
        const cardTexts = await evaluateInDock<string[]>(CARD_TEXTS_EXPRESSION);

        return cardTexts.length === cardCount && cardTexts.filter(text => text.includes(DOCK_SHARED_KEY_WARNING_TEXT)).length === 1;
    }, CONNECTION_WAIT_MS);
    console.log('ok   two targets with the same address and key keep a card each and one of them warns about it');

    await saveMultiRtmpConfig(MULTI_RTMP_CONFIG);
    await waitFor('the warning to go away', async () => !(await getDockText()).includes(DOCK_SHARED_KEY_WARNING_TEXT), CONNECTION_WAIT_MS);
    console.log('ok   the warning goes away with the shared key');
};
