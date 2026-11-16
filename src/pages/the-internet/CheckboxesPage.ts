import type { Locator, Page } from '@playwright/test';
import { baseUrl } from '@data/the-internet/siteData';

export class CheckboxesPage {
  private readonly checkboxes: Locator;

  constructor(private readonly page: Page) {
    this.checkboxes = page.locator('#checkboxes input[type="checkbox"]');
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/checkboxes`);
    await this.checkboxes.first().waitFor({ state: 'visible' });
  }

  getCheckbox(position: number): Locator {
    return this.checkboxes.nth(position - 1);
  }

  async checkCheckbox(position: number): Promise<void> {
    await this.getCheckbox(position).check();
  }
}
