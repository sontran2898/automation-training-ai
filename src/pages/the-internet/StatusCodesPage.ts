import type { Locator, Page } from '@playwright/test';
import { baseUrl } from '@data/the-internet/siteData';

export class StatusCodesPage {
  private readonly hereLink: Locator;
  private readonly message: Locator;

  constructor(private readonly page: Page) {
    this.hereLink = page.getByRole('link', { name: 'here', exact: true });
    this.message = page.locator('.example p');
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/status_codes`);
    await this.page.getByRole('link', { name: '200', exact: true }).waitFor({ state: 'visible' });
  }

  async openStatusCode(code: string): Promise<void> {
    await this.page.getByRole('link', { name: code, exact: true }).click();
  }

  async goBackToStatusCodes(): Promise<void> {
    await this.hereLink.click();
  }

  getStatusMessage(): Locator {
    return this.message.first();
  }
}
