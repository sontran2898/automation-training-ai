import type { Locator, Page } from '@playwright/test';
import { baseUrl } from '@data/the-internet/siteData';

export class ContextMenuPage {
  private readonly hotSpot: Locator;

  constructor(private readonly page: Page) {
    this.hotSpot = page.locator('#hot-spot');
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/context_menu`);
    await this.hotSpot.waitFor({ state: 'visible' });
  }

  // Right-clicks the box, dismisses the alert it raises and hands back what the alert said.
  async rightClickHotSpotAndDismissAlert(): Promise<string | null> {
    let alertMessage: string | null = null;
    this.page.once('dialog', async (dialog) => {
      alertMessage = dialog.message();
      await dialog.dismiss();
    });
    await this.hotSpot.click({ button: 'right' });
    return alertMessage;
  }
}
