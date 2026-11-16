import { test, expect } from '@fixtures/the-internet/app.fixture';
import { downloadPath } from '@data/the-internet/siteData';

test.describe('File Upload', () => {
  test('TC07: Upload a file', async ({ fileUploadPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/upload
    await fileUploadPage.open();

    // Step 3: Attach the file download/bb.txt to the file input
    await fileUploadPage.attachFile(downloadPath('bb.txt'));

    // Step 4: Click on Upload button
    await fileUploadPage.clickUpload();

    // Step 5: Verify uploaded files list contains "bb.txt"
    // Assertion: the uploaded files list names bb.txt
    await expect(fileUploadPage.getUploadedFiles(), 'Step 5: uploaded files list contains "bb.txt"').toContainText(
      'bb.txt',
    );
  });
});
