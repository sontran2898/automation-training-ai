import type { Locator, Page } from '@playwright/test';
import { multiSelectPageUrl } from '@data/the-internet/siteData';

export class MultiSelectPage {
  private readonly fruits: Locator;

  constructor(private readonly page: Page) {
    this.fruits = page.locator('#fruits');
  }

  async open(): Promise<void> {
    await this.page.goto(multiSelectPageUrl);
  }

  async selectFruits(values: string[]): Promise<void> {
    await this.fruits.selectOption(values);
  }

  getSelectedFruits(): Locator {
    return this.fruits.locator('option:checked');
  }
}
