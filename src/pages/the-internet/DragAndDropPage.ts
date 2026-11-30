import { BasePage } from "@pages/base/BasePage";
import { Locator } from "@playwright/test";

export class DragAndDropPage extends BasePage {
  private readonly pageLocators = {
    columnALabel: "#column-a",
    columnBLabel: "#column-b",
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/drag_and_drop");
    await this.expectVisible(this.element("columnALabel"), "[open] column A");
  }

  async dragColumnAOntoColumnB(): Promise<void> {
    await this.logClick(this.element("columnALabel"));
    await this.element("columnALabel").dragTo(this.element("columnBLabel"));
  }

  getColumnA(): Locator {
    return this.element("columnALabel");
  }
}
