import { BasePage } from "@pages/base/BasePage";
import { Locator, Page } from "@playwright/test";

export class FileUploadPage extends BasePage {
  private readonly pageLocators = {
    chooseFileUpload: "#file-upload",
    uploadBtn: (page: Page) => page.getByRole("button", { name: "Upload" }),
    uploadedFilesLabel: "#uploaded-files",
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/upload");
    await this.expectVisible(this.element("uploadBtn"), "[open] Upload button");
  }

  async attachFile(filePath: string): Promise<void> {
    await this.uploadFile(this.element("chooseFileUpload"), filePath);
  }

  async clickUpload(): Promise<void> {
    await this.clickWithLog(this.element("uploadBtn"));
  }

  getUploadedFiles(): Locator {
    return this.element("uploadedFilesLabel");
  }
}
