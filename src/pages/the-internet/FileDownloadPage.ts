import { BasePage } from "@pages/base/BasePage";
import { Page } from "@playwright/test";

export class FileDownloadPage extends BasePage {
  private readonly pageLocators = {
    headingLabel: (page: Page) =>
      page.getByRole("heading", { name: "File Downloader" }),
    fileHyperLink: (page: Page, fileName: string) =>
      page.getByRole("link", { name: fileName, exact: true }),
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/download");
    await this.expectVisible(this.element("headingLabel"), "[open] heading");
  }

  // The download event fires on click, so the listener is registered before the click.
  async downloadFile(fileName: string, saveToPath: string): Promise<void> {
    const fileLink = this.element("fileHyperLink")(fileName);
    await this.expectVisible(fileLink, `[downloadFile] link ${fileName}`);
    const downloadPromise = this.page.waitForEvent("download");
    await this.clickWithLog(fileLink);
    const download = await downloadPromise;
    await download.saveAs(saveToPath);
  }
}
