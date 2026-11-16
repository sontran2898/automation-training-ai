import type { Locator, Page } from '@playwright/test';
import { baseUrl } from '@data/the-internet/siteData';

export class DragAndDropPage {
  private readonly columnA: Locator;
  private readonly columnB: Locator;

  constructor(private readonly page: Page) {
    this.columnA = page.locator('#column-a');
    this.columnB = page.locator('#column-b');
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/drag_and_drop`);
    await this.columnA.waitFor({ state: 'visible' });
  }

  async dragColumnAOntoColumnB(): Promise<void> {
    await this.columnA.dragTo(this.columnB);
  }

  getColumnA(): Locator {
    return this.columnA;
  }
}
