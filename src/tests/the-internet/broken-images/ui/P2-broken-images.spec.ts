import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';

test.describe('Broken Images', { tag: '@e2e' }, () => {
  test('TC14: Detect broken images', async ({ brokenImagesPage, request }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/broken_images
    await brokenImagesPage.open();

    // step 3: Get all <img> elements on the page
    // step 4: For each image, read its src attribute
    const sources = await brokenImagesPage.getImageSources();

    for (const src of sources) {
      // step 5: Send HTTP GET request to https://the-internet.herokuapp.com/<src>
      const response = await request.get(`/${src}`);

      // step 6: Verify each response returns status code 200
      // Assertion: this image answers 200 (soft, so every image is reported)
      expect.soft(response.status(), `Step 6: GET /${src} returns status code 200`).toBe(200);
    }
  });
});
