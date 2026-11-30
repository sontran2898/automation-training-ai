import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';
import { TARGET_SLIDER_VALUE } from '@data/the-internet/horizontalSliderPage';

test.describe('Horizontal Slider', { tag: '@e2e' }, () => {
  test('TC10: Horizontal Slider - Set value to 3.5', async ({ horizontalSliderPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/horizontal_slider
    await horizontalSliderPage.open();

    // step 3: Read current slider value from #range
    // step 4: Press ArrowRight repeatedly until value reaches 3.5
    await horizontalSliderPage.moveSliderTo(TARGET_SLIDER_VALUE);

    // step 5: Verify slider value equals 3.5
    // Assertion: the value shown next to the slider is 3.5
    await expect(
      horizontalSliderPage.getSliderValue(),
      `Step 5: slider value equals ${TARGET_SLIDER_VALUE}`,
    ).toHaveText(String(TARGET_SLIDER_VALUE));
  });
});
