import { PlaywrightTestArgs } from "@playwright/test";
import { BrokenImagesPage } from "@pages/the-internet/BrokenImagesPage";
import { CheckboxesPage } from "@pages/the-internet/CheckboxesPage";
import { ContextMenuPage } from "@pages/the-internet/ContextMenuPage";
import { DragAndDropPage } from "@pages/the-internet/DragAndDropPage";
import { DropdownPage } from "@pages/the-internet/DropdownPage";
import { FileDownloadPage } from "@pages/the-internet/FileDownloadPage";
import { FileUploadPage } from "@pages/the-internet/FileUploadPage";
import { HorizontalSliderPage } from "@pages/the-internet/HorizontalSliderPage";
import { JavaScriptAlertsPage } from "@pages/the-internet/JavaScriptAlertsPage";
import { LoginPage } from "@pages/the-internet/LoginPage";
import { MultiSelectPage } from "@pages/the-internet/MultiSelectPage";
import { NestedFramesPage } from "@pages/the-internet/NestedFramesPage";
import { StatusCodesPage } from "@pages/the-internet/StatusCodesPage";
import { TablesPage } from "@pages/the-internet/TablesPage";

export type AppFixtures = {
  loginPage: LoginPage;
  checkboxesPage: CheckboxesPage;
  dropdownPage: DropdownPage;
  multiSelectPage: MultiSelectPage;
  statusCodesPage: StatusCodesPage;
  fileUploadPage: FileUploadPage;
  fileDownloadPage: FileDownloadPage;
  tablesPage: TablesPage;
  dragAndDropPage: DragAndDropPage;
  horizontalSliderPage: HorizontalSliderPage;
  contextMenuPage: ContextMenuPage;
  brokenImagesPage: BrokenImagesPage;
  nestedFramesPage: NestedFramesPage;
  javascriptAlertsPage: JavaScriptAlertsPage;
};

type AppDeps = PlaywrightTestArgs;

// The-internet is a public site, so the pages use the plain page and need no login.
export const appFixtures = {
  loginPage: async ({ page }: AppDeps, use: (r: LoginPage) => Promise<void>) => {
    await use(new LoginPage(page));
  },
  checkboxesPage: async ({ page }: AppDeps, use: (r: CheckboxesPage) => Promise<void>) => {
    await use(new CheckboxesPage(page));
  },
  dropdownPage: async ({ page }: AppDeps, use: (r: DropdownPage) => Promise<void>) => {
    await use(new DropdownPage(page));
  },
  multiSelectPage: async ({ page }: AppDeps, use: (r: MultiSelectPage) => Promise<void>) => {
    await use(new MultiSelectPage(page));
  },
  statusCodesPage: async ({ page }: AppDeps, use: (r: StatusCodesPage) => Promise<void>) => {
    await use(new StatusCodesPage(page));
  },
  fileUploadPage: async ({ page }: AppDeps, use: (r: FileUploadPage) => Promise<void>) => {
    await use(new FileUploadPage(page));
  },
  fileDownloadPage: async ({ page }: AppDeps, use: (r: FileDownloadPage) => Promise<void>) => {
    await use(new FileDownloadPage(page));
  },
  tablesPage: async ({ page }: AppDeps, use: (r: TablesPage) => Promise<void>) => {
    await use(new TablesPage(page));
  },
  dragAndDropPage: async ({ page }: AppDeps, use: (r: DragAndDropPage) => Promise<void>) => {
    await use(new DragAndDropPage(page));
  },
  horizontalSliderPage: async ({ page }: AppDeps, use: (r: HorizontalSliderPage) => Promise<void>) => {
    await use(new HorizontalSliderPage(page));
  },
  contextMenuPage: async ({ page }: AppDeps, use: (r: ContextMenuPage) => Promise<void>) => {
    await use(new ContextMenuPage(page));
  },
  brokenImagesPage: async ({ page }: AppDeps, use: (r: BrokenImagesPage) => Promise<void>) => {
    await use(new BrokenImagesPage(page));
  },
  nestedFramesPage: async ({ page }: AppDeps, use: (r: NestedFramesPage) => Promise<void>) => {
    await use(new NestedFramesPage(page));
  },
  javascriptAlertsPage: async ({ page }: AppDeps, use: (r: JavaScriptAlertsPage) => Promise<void>) => {
    await use(new JavaScriptAlertsPage(page));
  },
};
