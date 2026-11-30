import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';
import { FRAME_TEXTS } from '@data/the-internet/nestedFramesPage';

test.describe('Frame - Nested frames', { tag: '@e2e' }, () => {
  test('TC24: Frame - Nested frames', async ({ nestedFramesPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/nested_frames
    await nestedFramesPage.open();

    // step 3: Verify frame-left displays text "LEFT"
    // Assertion: frame-left shows LEFT
    await expect(nestedFramesPage.getFrameLeft(), `Step 3: frame-left displays text "${FRAME_TEXTS.left}"`).toHaveText(
      FRAME_TEXTS.left,
    );

    // step 4: Verify frame-middle displays text "MIDDLE"
    // Assertion: frame-middle shows MIDDLE
    await expect(
      nestedFramesPage.getFrameMiddle(),
      `Step 4: frame-middle displays text "${FRAME_TEXTS.middle}"`,
    ).toHaveText(FRAME_TEXTS.middle);

    // step 5: Verify frame-right displays text "RIGHT"
    // Assertion: frame-right shows RIGHT
    await expect(
      nestedFramesPage.getFrameRight(),
      `Step 5: frame-right displays text "${FRAME_TEXTS.right}"`,
    ).toHaveText(FRAME_TEXTS.right);

    // step 6: Verify frame-bottom displays text "BOTTOM"
    // Assertion: frame-bottom shows BOTTOM
    await expect(
      nestedFramesPage.getFrameBottom(),
      `Step 6: frame-bottom displays text "${FRAME_TEXTS.bottom}"`,
    ).toHaveText(FRAME_TEXTS.bottom);
  });
});
