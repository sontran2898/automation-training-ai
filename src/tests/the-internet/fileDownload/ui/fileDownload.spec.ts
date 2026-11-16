import fs from 'node:fs';
import { test, expect } from '@fixtures/the-internet/app.fixture';
import { downloadPath } from '@data/the-internet/siteData';

test.describe('File Download', () => {
  test('TC12: Download a single file', async ({ fileDownloadPage }) => {
    const fileName = 'Jpeg_with_exif.jpeg';

    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/download
    await fileDownloadPage.open();

    // Step 3: Click on link "Jpeg_with_exif.jpeg"
    // Step 4: Save downloaded file to download/Jpeg_with_exif.jpeg
    await fileDownloadPage.downloadFile(fileName, downloadPath(fileName));

    // Step 5: Verify file exists on local disk
    // Assertion: the downloaded file is on disk
    expect(fs.existsSync(downloadPath(fileName)), `Step 5: download/${fileName} exists on local disk`).toBe(true);
  });

  test('TC13: Download multiple files', async ({ fileDownloadPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/download
    await fileDownloadPage.open();

    // Step 3: For each filename in ["doc.txt", "bb.txt"]:
    for (const fileName of ['doc.txt', 'bb.txt']) {
      // Step 3.1: Click on the link with that filename
      // Step 3.2: Save downloaded file to download/<filename>
      await fileDownloadPage.downloadFile(fileName, downloadPath(fileName));

      // Step 3.3: Verify file exists on local disk
      // Assertion: this downloaded file is on disk
      expect(fs.existsSync(downloadPath(fileName)), `Step 3.3: download/${fileName} exists on local disk`).toBe(true);
    }
  });
});
