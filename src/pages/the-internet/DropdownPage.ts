import type { Locator, Page } from '@playwright/test';
import { baseUrl } from '@data/the-internet/siteData';

export class DropdownPage {
  private readonly dropdown: Locator;

  constructor(private readonly page: Page) {
    this.dropdown = page.locator('#dropdown');
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/dropdown`);
    await this.dropdown.waitFor({ state: 'visible' });
  }

  async selectOption(label: string): Promise<void> {
    await this.dropdown.selectOption({ label });
  }

  getSelectedOption(): Locator {
    return this.dropdown.locator('option:checked');
  }
}
