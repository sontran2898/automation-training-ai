import type { Locator, Page } from '@playwright/test';
import { baseUrl } from '@data/the-internet/siteData';

export class HorizontalSliderPage {
  private readonly slider: Locator;
  private readonly value: Locator;

  constructor(private readonly page: Page) {
    this.slider = page.getByRole('slider');
    this.value = page.locator('#range');
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/horizontal_slider`);
    await this.slider.waitFor({ state: 'visible' });
  }

  // Presses ArrowRight until the shown value reaches the target; maxPresses stops a runaway loop.
  async moveSliderTo(target: number, maxPresses = 20): Promise<void> {
    await this.slider.focus();
    for (let presses = 0; presses < maxPresses; presses++) {
      const current = Number(await this.value.textContent());
      if (current >= target) return;
      await this.slider.press('ArrowRight');
    }
  }

  getSliderValue(): Locator {
    return this.value;
  }
}
