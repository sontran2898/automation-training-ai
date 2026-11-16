import { test, expect } from '@fixtures/the-internet/app.fixture';
import { baseUrl } from '@data/the-internet/siteData';

test.describe('Broken Images', () => {
  test('TC14: Detect broken images', async ({ brokenImagesPage, request }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/broken_images
    await brokenImagesPage.open();

    // Step 3: Get all <img> elements on the page
    // Step 4: For each image, read its src attribute
    const sources = await brokenImagesPage.getImageSources();

    for (const src of sources) {
      // Step 5: Send HTTP GET request to https://the-internet.herokuapp.com/<src>
      const response = await request.get(`${baseUrl}/${src}`);

      // Step 6: Verify each response returns status code 200
      // Assertion: this image answers 200 (soft, so every image is reported)
      expect.soft(response.status(), `Step 6: GET /${src} returns status code 200`).toBe(200);
    }
  });
});
