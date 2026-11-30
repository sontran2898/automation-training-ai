import { BasePage } from "@pages/base/BasePage";
import { Locator, Page } from "@playwright/test";

export class LoginPage extends BasePage {
  private readonly pageLocators = {
    usernameTextbox: (page: Page) => page.getByLabel("Username"),
    passwordTextbox: (page: Page) => page.getByLabel("Password"),
    loginBtn: (page: Page) => page.getByRole("button", { name: "Login" }),
    flashMessageLabel: "#flash",
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/login");
    await this.expectVisible(this.element("loginBtn"), "[open] Login button");
  }

  async login(username: string, password: string): Promise<void> {
    await this.fillWithLog(this.element("usernameTextbox"), username);
    await this.fillWithLog(this.element("passwordTextbox"), password, {
      isSensitive: true,
    });
    await this.clickWithLog(this.element("loginBtn"));
  }

  getFlashMessage(): Locator {
    return this.element("flashMessageLabel");
  }
}
