import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';
import { UPLOAD_FILE_NAME } from '@data/the-internet/fileUploadPage';
import { downloadPath } from '@helpers/the-internet/downloads';

test.describe('File Upload', { tag: '@e2e' }, () => {
  test('TC07: Upload a file', async ({ fileUploadPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/upload
    await fileUploadPage.open();

    // step 3: Attach the file download/bb.txt to the file input
    await fileUploadPage.attachFile(downloadPath(UPLOAD_FILE_NAME));

    // step 4: Click on Upload button
    await fileUploadPage.clickUpload();

    // step 5: Verify uploaded files list contains "bb.txt"
    // Assertion: the uploaded files list names bb.txt
    await expect(
      fileUploadPage.getUploadedFiles(),
      `Step 5: uploaded files list contains "${UPLOAD_FILE_NAME}"`,
    ).toContainText(UPLOAD_FILE_NAME);
  });
});
