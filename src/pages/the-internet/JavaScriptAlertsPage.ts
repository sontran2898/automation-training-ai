import { BasePage } from "@pages/base/BasePage";
import { Locator, Page } from "@playwright/test";

export type DialogAction = "accept" | "dismiss";

export class JavaScriptAlertsPage extends BasePage {
  private readonly pageLocators = {
    jsAlertBtn: (page: Page) => page.getByRole("button", { name: "Click for JS Alert" }),
    jsConfirmBtn: (page: Page) => page.getByRole("button", { name: "Click for JS Confirm" }),
    jsPromptBtn: (page: Page) => page.getByRole("button", { name: "Click for JS Prompt" }),
    resultLabel: "#result",
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/javascript_alerts");
    await this.expectVisible(this.element("jsAlertBtn"), "[open] JS Alert button");
  }

  async clickJsAlertAndAccept(): Promise<string | null> {
    return this.clickAndRespond(this.element("jsAlertBtn"), "accept");
  }

  async clickJsConfirmAndRespond(action: DialogAction): Promise<string | null> {
    return this.clickAndRespond(this.element("jsConfirmBtn"), action);
  }

  async clickJsPromptAndAccept(text: string): Promise<string | null> {
    return this.clickAndRespond(this.element("jsPromptBtn"), "accept", text);
  }

  getResult(): Locator {
    return this.element("resultLabel");
  }

  // The dialog opens as soon as the button is clicked, so the listener is registered before the click.
  // It reads the message, then answers the dialog, and the message is handed back for the spec to check.
  private async clickAndRespond(
    button: Locator,
    action: DialogAction,
    promptText?: string,
  ): Promise<string | null> {
    let dialogMessage: string | null = null;
    this.page.once("dialog", async (dialog) => {
      dialogMessage = dialog.message();
      if (action === "accept") {
        await dialog.accept(promptText);
      } else {
        await dialog.dismiss();
      }
    });
    await this.clickWithLog(button);
    return dialogMessage;
  }
}
