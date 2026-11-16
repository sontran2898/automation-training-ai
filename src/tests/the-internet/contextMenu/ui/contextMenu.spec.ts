import { test, expect } from '@fixtures/the-internet/app.fixture';

test.describe('Right click - Context menu', () => {
  test('TC11: Right click - Context menu', async ({ contextMenuPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/context_menu
    await contextMenuPage.open();

    // Step 3: Right click on #hot-spot
    // Step 5: Dismiss the alert (done together with step 3 so the alert text can be read first)
    const alertMessage = await contextMenuPage.rightClickHotSpotAndDismissAlert();

    // Step 4: Verify alert message "You selected a context menu"
    // Assertion: the alert said exactly that
    expect(alertMessage, 'Step 4: alert message is "You selected a context menu"').toBe('You selected a context menu');
  });
});
