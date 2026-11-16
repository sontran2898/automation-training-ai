import type { Locator, Page } from '@playwright/test';
import { baseUrl } from '@data/the-internet/siteData';

export interface TableRow {
  firstName: string;
  lastName: string;
  dueText: string;
  due: number;
}

export class TablesPage {
  private readonly table: Locator;
  private readonly headers: Locator;
  private readonly rows: Locator;

  constructor(private readonly page: Page) {
    this.table = page.locator('#table1');
    this.headers = this.table.locator('thead th');
    this.rows = this.table.locator('tbody tr');
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/tables`);
    await this.table.waitFor({ state: 'visible' });
  }

  async getRows(): Promise<TableRow[]> {
    const headerNames = (await this.headers.allInnerTexts()).map((h) => h.trim());
    const lastNameIndex = headerNames.indexOf('Last Name');
    const firstNameIndex = headerNames.indexOf('First Name');
    const dueIndex = headerNames.indexOf('Due');
    const cells = await this.rows.evaluateAll((trs) =>
      trs.map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent ?? '').trim())),
    );
    return cells.map((row) => ({
      lastName: row[lastNameIndex],
      firstName: row[firstNameIndex],
      dueText: row[dueIndex],
      due: Number(row[dueIndex].replace(/[^0-9.-]/g, '')),
    }));
  }

  getRowWithDue(dueText: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('cell', { name: dueText, exact: true }) });
  }
}
