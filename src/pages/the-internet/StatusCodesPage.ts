import { BasePage } from "@pages/base/BasePage";
import { Locator, Page } from "@playwright/test";

export class StatusCodesPage extends BasePage {
  private readonly pageLocators = {
    hereHyperLink: (page: Page) =>
      page.getByRole("link", { name: "here", exact: true }),
    statusCodeHyperLink: (page: Page, code: string) =>
      page.getByRole("link", { name: code, exact: true }),
    messageLabel: ".example p",
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/status_codes");
    await this.expectVisible(
      this.element("statusCodeHyperLink")("200"),
      "[open] 200 link",
    );
  }

  async openStatusCode(code: string): Promise<void> {
    await this.clickWithLog(this.element("statusCodeHyperLink")(code));
  }

  async goBackToStatusCodes(): Promise<void> {
    await this.clickWithLog(this.element("hereHyperLink"));
  }

  getStatusMessage(): Locator {
    return this.element("messageLabel").first();
  }
}
