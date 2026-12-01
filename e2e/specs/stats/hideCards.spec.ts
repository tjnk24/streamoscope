import {HIDDEN_CARD_TOAST_WAIT_MS} from '__e2e/consts';
import {expect, test} from '__e2e/fixtures';
import {advanceClockUntil} from '__e2e/utils/advanceClockUntil';

import {HIDDEN_CARD_TITLE} from './consts';

test.beforeEach(async ({mainLayout}) => {
    await mainLayout.open();
    await mainLayout.closeUpdatedToast();
});

test('a closed card comes back from the toast', async ({page, statsPage}) => {
    await test.step('the × hides the card and the toast offers it back', async () => {
        await statsPage.hideCard(statsPage.outputCard(HIDDEN_CARD_TITLE));

        await expect(statsPage.outputCard(HIDDEN_CARD_TITLE)).toHaveCount(0);

        await advanceClockUntil(page, timeout => expect(statsPage.hiddenCardToast).toBeVisible({timeout}));
    });

    await test.step('Bring back in the toast returns the card', async () => {
        await statsPage.toastRestoreButton.click();

        await expect(statsPage.outputCard(HIDDEN_CARD_TITLE)).toBeVisible();

        await advanceClockUntil(page, timeout => expect(statsPage.hiddenCardToast).toBeHidden({timeout}));
    });
});

test('a closed card stays hidden and comes back from the settings', async ({page, mainLayout, statsPage, settingsPage}) => {
    await test.step('the card is closed and the settings list it', async () => {
        await statsPage.hideCard(statsPage.outputCard(HIDDEN_CARD_TITLE));
        await advanceClockUntil(page, timeout => expect(statsPage.hiddenCardToast).toBeVisible({timeout}));
        await page.clock.runFor(HIDDEN_CARD_TOAST_WAIT_MS);
        await advanceClockUntil(page, timeout => expect(statsPage.hiddenCardToast).toBeHidden({timeout}));
        await mainLayout.settingsButton.click();

        await expect(settingsPage.hiddenCardsTitle).toBeVisible();
        await expect(settingsPage.restoreCardButtons).toHaveCount(1);
        await expect(page.getByText(HIDDEN_CARD_TITLE, {exact: true})).toBeVisible();
    });

    await test.step('the card stays hidden after a trip to the settings', async () => {
        await mainLayout.backToStatsButton.click();

        await expect(statsPage.outputCard(HIDDEN_CARD_TITLE)).toHaveCount(0);
    });

    await test.step('Bring back in the settings returns the card and empties the list', async () => {
        await mainLayout.settingsButton.click();
        await settingsPage.restoreCardButtons.click();

        await expect(settingsPage.hiddenCardsTitle).toBeHidden();

        await mainLayout.backToStatsButton.click();

        await expect(statsPage.outputCard(HIDDEN_CARD_TITLE)).toBeVisible();
    });
});

test('the × of the OBS and PC card turns its switch off', async ({mainLayout, statsPage, settingsPage}) => {
    await statsPage.hideCard(statsPage.generalCard);

    await expect(statsPage.generalCard).toBeHidden();

    await mainLayout.settingsButton.click();

    await expect(settingsPage.generalCardSwitch).not.toBeChecked();
});
