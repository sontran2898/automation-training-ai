import { test, expect } from '@fixtures/todomvc/ui/gatekeeper.fixture';
import { FILLER_TODOS, INTENTIONAL_FAILURE_TITLE, WRONG_FOOTER_TEXT } from '@data/todomvc/screenshotPage';
import { failureScreenshotName, screenshotPath } from '@helpers/common/screenshots';

// TC23 steps 5-6: this test FAILS ON PURPOSE.
// The name does not end in .spec.ts, so the normal run never picks it up. It is run only by the
// "Screenshot utilities" spec, through playwright.intentional-failure.config.ts.

// Capture a screenshot named failure-<test-title>.png whenever a test did not end as expected
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    await page.screenshot({ path: screenshotPath(failureScreenshotName(testInfo.title)), fullPage: true });
  }
});

test(INTENTIONAL_FAILURE_TITLE, async ({ todoPage }) => {
  await todoPage.open();
  await todoPage.addTodo(FILLER_TODOS[0]);

  // Assertion that cannot pass: one todo is listed, never 999
  await expect(todoPage.getItemsLeft(), 'Intentional failure: the footer never reads 999 items left').toContainText(
    WRONG_FOOTER_TEXT,
    { timeout: 2000 },
  );
});
