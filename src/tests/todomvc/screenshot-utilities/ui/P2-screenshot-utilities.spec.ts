import fs from 'node:fs';
import { test, expect } from '@fixtures/todomvc/ui/gatekeeper.fixture';
import {
  ELEMENT_FILE,
  FILLER_TODOS,
  FULL_PAGE_FILE,
  INTENTIONAL_FAILURE_CONFIG,
  INTENTIONAL_FAILURE_TITLE,
  SMALL_VIEWPORT,
} from '@data/todomvc/screenshotPage';
import { runPlaywrightConfig } from '@helpers/common/playwright-run';
import {
  failureScreenshotName,
  readPngSize,
  removeFileIfExists,
  screenshotPath,
} from '@helpers/common/screenshots';

// Largest difference, in pixels, accepted between an element and its screenshot (rounding).
const SIZE_TOLERANCE_PX = 2;

test.describe('Screenshot utilities', { tag: '@e2e' }, () => {
  // A short viewport makes the page taller than the viewport, so a full-page shot has below-fold content.
  test.use({ viewport: SMALL_VIEWPORT });

  test('TC23: Screenshot utilities', async ({ todoPage }) => {
    // Steps 5-6 start a second Playwright run in its own process, so this test needs more time.
    test.setTimeout(120_000);

    const fullPageFile = screenshotPath(FULL_PAGE_FILE);
    const elementFile = screenshotPath(ELEMENT_FILE);
    const failureFile = screenshotPath(failureScreenshotName(INTENTIONAL_FAILURE_TITLE));

    // Arrange: remove files of an earlier run, so "exists" proves this run created them
    for (const file of [fullPageFile, elementFile, failureFile]) {
      removeFileIfExists(file);
    }

    // Arrange: open TodoMVC and add enough todos to be taller than the viewport (the test case names no page)
    await todoPage.open();
    await todoPage.addTodos(FILLER_TODOS);

    // step 1: Take a full-page screenshot and save as screenshot.png
    await todoPage.takeFullPageScreenshot(fullPageFile);

    // step 2: Verify screenshot.png exists on disk and includes below-fold content (not just viewport)
    // Assertion: the file exists
    expect(fs.existsSync(fullPageFile), 'Step 2: screenshot.png exists on disk').toBe(true);
    // Assertion: the image is taller than the viewport
    const fullPageSize = readPngSize(fullPageFile);
    expect(
      fullPageSize.height,
      `Step 2: screenshot.png is taller than the ${SMALL_VIEWPORT.height}px viewport (below-fold content included)`,
    ).toBeGreaterThan(SMALL_VIEWPORT.height);

    // step 3: Take an element-only screenshot of any <h1> and save as element.png
    await todoPage.takeHeadingScreenshot(elementFile);

    // step 4: Verify element.png exists on disk and contains only that element
    // Assertion: the file exists
    expect(fs.existsSync(elementFile), 'Step 4: element.png exists on disk').toBe(true);
    // Assertion: the image has the size of the <h1> and is smaller than the full page
    const headingBox = await todoPage.getHeading().boundingBox();
    expect(headingBox, 'Step 4: the <h1> is on the page').not.toBeNull();
    const elementSize = readPngSize(elementFile);
    expect(
      Math.abs(elementSize.width - headingBox!.width),
      'Step 4: element.png is as wide as the <h1>',
    ).toBeLessThanOrEqual(SIZE_TOLERANCE_PX);
    expect(
      Math.abs(elementSize.height - headingBox!.height),
      'Step 4: element.png is as high as the <h1>',
    ).toBeLessThanOrEqual(SIZE_TOLERANCE_PX);
    expect(elementSize.height, 'Step 4: element.png is smaller than the full-page screenshot').toBeLessThan(
      fullPageSize.height,
    );

    // step 5: Write a test that fails intentionally, and capture a screenshot named failure-<test-title>.png on failure
    // The failing test is TC23-intentional-failure.failing.ts. It is outside the normal run on purpose and is
    // started here on its own config, so the failure it makes is the one this test inspects.
    const run = runPlaywrightConfig(INTENTIONAL_FAILURE_CONFIG);

    // step 6: Verify the failure screenshot file is created AND the test still reports as failed (not silently passed)
    // Assertion: the failure screenshot exists
    expect(fs.existsSync(failureFile), `Step 6: ${failureScreenshotName(INTENTIONAL_FAILURE_TITLE)} exists on disk`).toBe(
      true,
    );
    // Assertion: the run ended with a failure
    expect(run.exitCode, 'Step 6: the intentional failure makes the run exit with a failure').not.toBe(0);
    // Assertion: exactly that test is reported as failed
    expect(run.output, 'Step 6: the run reports 1 failed test').toMatch(/1 failed/);
  });
});
