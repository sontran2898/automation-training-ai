import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';
import { STATUS_CODES } from '@data/the-internet/statusCodesPage';

test.describe('Hyperlink - Status codes', { tag: '@e2e' }, () => {
  test('TC06: Hyperlink - Status codes navigation', async ({ statusCodesPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/status_codes
    await statusCodesPage.open();

    for (const code of STATUS_CODES) {
      // steps 3 / 6 / 9 / 12: Click on "<code>"
      await statusCodesPage.openStatusCode(code);

      // steps 4 / 7 / 10 / 13: Verify "<code> status code" page appears
      // Assertion: the page says it returned this status code
      await expect(
        statusCodesPage.getStatusMessage(),
        `Verify: "${code} status code" page appears`,
      ).toContainText(`${code} status code`);

      // steps 5 / 8 / 11 / 14: Click on "here"
      await statusCodesPage.goBackToStatusCodes();
    }
  });
});
