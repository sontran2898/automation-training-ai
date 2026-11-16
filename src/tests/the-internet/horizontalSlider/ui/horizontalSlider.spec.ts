import { test, expect } from '@fixtures/the-internet/app.fixture';

test.describe('Horizontal Slider', () => {
  test('TC10: Horizontal Slider - Set value to 3.5', async ({ horizontalSliderPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/horizontal_slider
    await horizontalSliderPage.open();

    // Step 3: Read current slider value from #range
    // Step 4: Press ArrowRight repeatedly until value reaches 3.5
    await horizontalSliderPage.moveSliderTo(3.5);

    // Step 5: Verify slider value equals 3.5
    // Assertion: the value shown next to the slider is 3.5
    await expect(horizontalSliderPage.getSliderValue(), 'Step 5: slider value equals 3.5').toHaveText('3.5');
  });
});
