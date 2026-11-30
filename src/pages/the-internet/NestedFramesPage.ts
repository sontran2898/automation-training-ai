import { BasePage } from "@pages/base/BasePage";
import { Locator, Page } from "@playwright/test";

export class NestedFramesPage extends BasePage {
  // frame-left, frame-middle and frame-right sit inside frame-top, so they need two frameLocator hops.
  private readonly pageLocators = {
    frameLeftBody: (page: Page) =>
      page
        .frameLocator('frame[name="frame-top"]')
        .frameLocator('frame[name="frame-left"]')
        .locator("body"),
    frameMiddleBody: (page: Page) =>
      page
        .frameLocator('frame[name="frame-top"]')
        .frameLocator('frame[name="frame-middle"]')
        .locator("body"),
    frameRightBody: (page: Page) =>
      page
        .frameLocator('frame[name="frame-top"]')
        .frameLocator('frame[name="frame-right"]')
        .locator("body"),
    frameBottomBody: (page: Page) =>
      page.frameLocator('frame[name="frame-bottom"]').locator("body"),
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/nested_frames");
    await this.expectVisible(this.element("frameBottomBody"), "[open] frame-bottom");
  }

  getFrameLeft(): Locator {
    return this.element("frameLeftBody");
  }

  getFrameMiddle(): Locator {
    return this.element("frameMiddleBody");
  }

  getFrameRight(): Locator {
    return this.element("frameRightBody");
  }

  getFrameBottom(): Locator {
    return this.element("frameBottomBody");
  }
}
