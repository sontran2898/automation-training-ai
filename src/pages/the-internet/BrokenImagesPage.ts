import { BasePage } from "@pages/base/BasePage";

export class BrokenImagesPage extends BasePage {
  private readonly pageLocators = {
    exampleImg: ".example img",
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/broken_images");
    await this.element("exampleImg").first().waitFor({ state: "attached" });
  }

  async getImageSources(): Promise<string[]> {
    return this.element("exampleImg").evaluateAll((images) =>
      images.map((image) => image.getAttribute("src") ?? ""),
    );
  }
}
