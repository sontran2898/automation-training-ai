import { BasePage } from "@pages/base/BasePage";
import { Locator } from "@playwright/test";

export class DropdownPage extends BasePage {
  private readonly pageLocators = {
    optionsDropdown: "#dropdown",
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/dropdown");
    await this.expectVisible(
      this.element("optionsDropdown"),
      "[open] options dropdown",
    );
  }

  async selectOption(label: string): Promise<void> {
    await this.element("optionsDropdown").selectOption({ label });
  }

  getSelectedOption(): Locator {
    return this.element("optionsDropdown").locator("option:checked");
  }
}
