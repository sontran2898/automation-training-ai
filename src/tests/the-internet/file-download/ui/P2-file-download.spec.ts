import fs from 'node:fs';
import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';
import { MULTIPLE_DOWNLOAD_FILES, SINGLE_DOWNLOAD_FILE } from '@data/the-internet/fileDownloadPage';
import { downloadPath } from '@helpers/the-internet/downloads';

test.describe('File Download', { tag: '@e2e' }, () => {
  test('TC12: Download a single file', async ({ fileDownloadPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/download
    await fileDownloadPage.open();

    // step 3: Click on link "Jpeg_with_exif.jpeg"
    // step 4: Save downloaded file to download/Jpeg_with_exif.jpeg
    await fileDownloadPage.downloadFile(SINGLE_DOWNLOAD_FILE, downloadPath(SINGLE_DOWNLOAD_FILE));

    // step 5: Verify file exists on local disk
    // Assertion: the downloaded file is on disk
    expect(
      fs.existsSync(downloadPath(SINGLE_DOWNLOAD_FILE)),
      `Step 5: download/${SINGLE_DOWNLOAD_FILE} exists on local disk`,
    ).toBe(true);
  });

  test('TC13: Download multiple files', async ({ fileDownloadPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/download
    await fileDownloadPage.open();

    // step 3: For each filename in ["doc.txt", "bb.txt"]:
    for (const fileName of MULTIPLE_DOWNLOAD_FILES) {
      // step 3.1: Click on the link with that filename
      // step 3.2: Save downloaded file to download/<filename>
      await fileDownloadPage.downloadFile(fileName, downloadPath(fileName));

      // step 3.3: Verify file exists on local disk
      // Assertion: this downloaded file is on disk
      expect(fs.existsSync(downloadPath(fileName)), `Step 3.3: download/${fileName} exists on local disk`).toBe(true);
    }
  });
});
