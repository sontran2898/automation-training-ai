import type { Page } from '@playwright/test';
import { baseUrl } from '@data/the-internet/siteData';

export class FileDownloadPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/download`);
    await this.page.getByRole('heading', { name: 'File Downloader' }).waitFor({ state: 'visible' });
  }

  async downloadFile(fileName: string, saveToPath: string): Promise<void> {
    const fileLink = this.page.getByRole('link', { name: fileName, exact: true });
    await fileLink.waitFor({ state: 'visible' });
    const downloadPromise = this.page.waitForEvent('download');
    await fileLink.click();
    const download = await downloadPromise;
    await download.saveAs(saveToPath);
  }
}
