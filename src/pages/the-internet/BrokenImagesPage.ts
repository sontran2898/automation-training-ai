import type { Locator, Page } from '@playwright/test';
import { baseUrl } from '@data/the-internet/siteData';

export class BrokenImagesPage {
  private readonly images: Locator;

  constructor(private readonly page: Page) {
    this.images = page.locator('.example img');
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/broken_images`);
    await this.images.first().waitFor({ state: 'attached' });
  }

  async getImageSources(): Promise<string[]> {
    return this.images.evaluateAll((imgs) => imgs.map((img) => img.getAttribute('src') ?? ''));
  }
}
