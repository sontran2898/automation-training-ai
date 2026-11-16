import type { Locator, Page } from '@playwright/test';
import { baseUrl } from '@data/the-internet/siteData';

export class FileUploadPage {
  private readonly fileInput: Locator;
  private readonly uploadButton: Locator;
  private readonly uploadedFiles: Locator;

  constructor(private readonly page: Page) {
    this.fileInput = page.locator('#file-upload');
    this.uploadButton = page.getByRole('button', { name: 'Upload' });
    this.uploadedFiles = page.locator('#uploaded-files');
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/upload`);
    await this.uploadButton.waitFor({ state: 'visible' });
  }

  async attachFile(filePath: string): Promise<void> {
    await this.fileInput.setInputFiles(filePath);
  }

  async clickUpload(): Promise<void> {
    await this.uploadButton.click();
  }

  getUploadedFiles(): Locator {
    return this.uploadedFiles;
  }
}
