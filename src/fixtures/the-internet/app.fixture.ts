import { test as base, expect } from '@playwright/test';
import { LoginPage } from '@pages/the-internet/LoginPage';
import { CheckboxesPage } from '@pages/the-internet/CheckboxesPage';
import { DropdownPage } from '@pages/the-internet/DropdownPage';
import { MultiSelectPage } from '@pages/the-internet/MultiSelectPage';
import { StatusCodesPage } from '@pages/the-internet/StatusCodesPage';
import { FileUploadPage } from '@pages/the-internet/FileUploadPage';
import { FileDownloadPage } from '@pages/the-internet/FileDownloadPage';
import { TablesPage } from '@pages/the-internet/TablesPage';
import { DragAndDropPage } from '@pages/the-internet/DragAndDropPage';
import { HorizontalSliderPage } from '@pages/the-internet/HorizontalSliderPage';
import { ContextMenuPage } from '@pages/the-internet/ContextMenuPage';
import { BrokenImagesPage } from '@pages/the-internet/BrokenImagesPage';

type AppFixtures = {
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
};

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  checkboxesPage: async ({ page }, use) => {
    await use(new CheckboxesPage(page));
  },
  dropdownPage: async ({ page }, use) => {
    await use(new DropdownPage(page));
  },
  multiSelectPage: async ({ page }, use) => {
    await use(new MultiSelectPage(page));
  },
  statusCodesPage: async ({ page }, use) => {
    await use(new StatusCodesPage(page));
  },
  fileUploadPage: async ({ page }, use) => {
    await use(new FileUploadPage(page));
  },
  fileDownloadPage: async ({ page }, use) => {
    await use(new FileDownloadPage(page));
  },
  tablesPage: async ({ page }, use) => {
    await use(new TablesPage(page));
  },
  dragAndDropPage: async ({ page }, use) => {
    await use(new DragAndDropPage(page));
  },
  horizontalSliderPage: async ({ page }, use) => {
    await use(new HorizontalSliderPage(page));
  },
  contextMenuPage: async ({ page }, use) => {
    await use(new ContextMenuPage(page));
  },
  brokenImagesPage: async ({ page }, use) => {
    await use(new BrokenImagesPage(page));
  },
});

export { expect };
