import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';
import { CONTEXT_MENU_ALERT_MESSAGE } from '@data/the-internet/contextMenuPage';

test.describe('Right click - Context menu', { tag: '@e2e' }, () => {
  test('TC11: Right click - Context menu', async ({ contextMenuPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/context_menu
    await contextMenuPage.open();

    // step 3: Right click on #hot-spot
    // step 5: Dismiss the alert (done together with step 3 so the alert text can be read first)
    const alertMessage = await contextMenuPage.rightClickHotSpotAndDismissAlert();

    // step 4: Verify alert message "You selected a context menu"
    // Assertion: the alert said exactly that
    expect(alertMessage, `Step 4: alert message is "${CONTEXT_MENU_ALERT_MESSAGE}"`).toBe(CONTEXT_MENU_ALERT_MESSAGE);
  });
});
