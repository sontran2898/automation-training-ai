import { BasePage } from "@pages/base/BasePage";
import { Locator, Page } from "@playwright/test";

export interface TableRow {
  firstName: string;
  lastName: string;
  dueText: string;
  due: number;
}

export class TablesPage extends BasePage {
  private readonly pageLocators = {
    exampleTable: "#table1",
    headerColumn: "#table1 thead th",
    bodyRow: "#table1 tbody tr",
    rowByDue: (page: Page, dueText: string) =>
      page
        .locator("#table1 tbody tr")
        .filter({ has: page.getByRole("cell", { name: dueText, exact: true }) }),
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo("/tables");
    await this.expectVisible(this.element("exampleTable"), "[open] table");
  }

  async getRows(): Promise<TableRow[]> {
    const headerNames = (await this.element("headerColumn").allInnerTexts()).map(
      (header) => header.trim(),
    );
    const lastNameIndex = headerNames.indexOf("Last Name");
    const firstNameIndex = headerNames.indexOf("First Name");
    const dueIndex = headerNames.indexOf("Due");
    const cells = await this.element("bodyRow").evaluateAll((rows) =>
      rows.map((row) =>
        Array.from(row.querySelectorAll("td")).map((cell) =>
          (cell.textContent ?? "").trim(),
        ),
      ),
    );
    return cells.map((row) => ({
      lastName: row[lastNameIndex],
      firstName: row[firstNameIndex],
      dueText: row[dueIndex],
      due: Number(row[dueIndex].replace(/[^0-9.-]/g, "")),
    }));
  }

  getRowWithDue(dueText: string): Locator {
    return this.element("rowByDue")(dueText);
  }
}
