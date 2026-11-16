import { test, expect } from '@fixtures/the-internet/app.fixture';

test.describe('Hyperlink - Status codes', () => {
  test('TC06: Hyperlink - Status codes navigation', async ({ statusCodesPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/status_codes
    await statusCodesPage.open();

    for (const code of ['200', '301', '404', '500']) {
      // Steps 3 / 6 / 9 / 12: Click on "<code>"
      await statusCodesPage.openStatusCode(code);

      // Steps 4 / 7 / 10 / 13: Verify "<code> status code" page appears
      // Assertion: the page says it returned this status code
      await expect(
        statusCodesPage.getStatusMessage(),
        `Verify: "${code} status code" page appears`,
      ).toContainText(`${code} status code`);

      // Steps 5 / 8 / 11 / 14: Click on "here"
      await statusCodesPage.goBackToStatusCodes();
    }
  });
});
