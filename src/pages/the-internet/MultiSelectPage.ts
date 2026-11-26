import { BasePage } from "@pages/base/BasePage";
import { Locator } from "@playwright/test";
import { MULTI_SELECT_PAGE_URL } from "@data/the-internet/dropdownPage";

export class MultiSelectPage extends BasePage {
  private readonly pageLocators = {
    fruitsDropdown: "#fruits",
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo(MULTI_SELECT_PAGE_URL);
  }

  async selectFruits(values: string[]): Promise<void> {
    await this.element("fruitsDropdown").selectOption(values);
  }

  getSelectedFruits(): Locator {
    return this.element("fruitsDropdown").locator("option:checked");
  }
}
