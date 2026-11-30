import { BasePage } from "@pages/base/BasePage";

export class ContextMenuPage extends BasePage {
  private readonly pageLocators = {
    hotSpotLabel: "#hot-spot",
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/context_menu");
    await this.expectVisible(this.element("hotSpotLabel"), "[open] hot spot");
  }

  // Right-clicks the box, dismisses the alert it raises and hands back what the alert said.
  async rightClickHotSpotAndDismissAlert(): Promise<string | null> {
    let alertMessage: string | null = null;
    this.page.once("dialog", async (dialog) => {
      alertMessage = dialog.message();
      await dialog.dismiss();
    });
    await this.clickWithLog(this.element("hotSpotLabel"), { button: "right" });
    return alertMessage;
  }
}
