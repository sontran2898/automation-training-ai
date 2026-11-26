import { BasePage } from "@pages/base/BasePage";
import { Locator, Page } from "@playwright/test";

export class HorizontalSliderPage extends BasePage {
  private readonly pageLocators = {
    horizontalSlider: (page: Page) => page.getByRole("slider"),
    valueLabel: "#range",
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/horizontal_slider");
    await this.expectVisible(this.element("horizontalSlider"), "[open] slider");
  }

  // Presses ArrowRight until the shown value reaches the target; maxPresses stops a runaway loop.
  async moveSliderTo(target: number, maxPresses = 20): Promise<void> {
    const slider = this.element("horizontalSlider");
    await slider.focus();
    for (let presses = 0; presses < maxPresses; presses++) {
      const current = Number(await this.element("valueLabel").textContent());
      if (current >= target) return;
      await slider.press("ArrowRight");
    }
  }

  getSliderValue(): Locator {
    return this.element("valueLabel");
  }
}
