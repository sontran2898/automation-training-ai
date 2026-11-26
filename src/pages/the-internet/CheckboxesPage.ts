import { BasePage } from "@pages/base/BasePage";
import { Locator } from "@playwright/test";

export class CheckboxesPage extends BasePage {
  private readonly pageLocators = {
    checkboxList: '#checkboxes input[type="checkbox"]',
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/checkboxes");
    await this.expectVisible(
      this.element("checkboxList").first(),
      "[open] first checkbox",
    );
  }

  getCheckbox(position: number): Locator {
    return this.element("checkboxList").nth(position - 1);
  }

  async checkCheckbox(position: number): Promise<void> {
    const checkbox = this.getCheckbox(position);
    await this.logClick(checkbox);
    await checkbox.check();
  }
}
