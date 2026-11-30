import path from "node:path";

import { expect } from "@playwright/test";
import { CommonPage } from "@vizplatform/automation-lib";

export abstract class BasePage extends CommonPage {
  readonly successToastMessage = this.page.locator(
    ".Toastify__toast-body span",
  );
  readonly importFileButton = this.page.locator('button[aria-label="Import"]');
  readonly importFileInput = this.page.locator('//input[@data-testid="upload-input"]');

  async verifySuccessToastMessage(expectedText: string) {
    await this.expectVisible(this.successToastMessage);
    expect(this.successToastMessage).toHaveText(expectedText);
  }

  async importFile(filePath: string) {
    await this.clickWithLog(this.importFileButton);
    await this.expectVisible(this.page.locator(".cmp-dialog__content"));
    await this.uploadFile(this.importFileInput, filePath);

    const fileName = path.basename(filePath);
    await this.expectVisible(
      this.page.getByText(fileName, { exact: true }),
    );
    await this.clickWithLog(this.page.getByRole("button", { name: "Import" }));
  }

  async goto(endpoint: string) {
    await this.navigateTo(endpoint);
  }
}
