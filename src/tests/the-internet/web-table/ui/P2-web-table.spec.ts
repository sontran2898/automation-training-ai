import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';

test.describe('Web Table', { tag: '@e2e' }, () => {
  test('TC08: Web Table - Validate largest due person from a table', async ({ tablesPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/tables
    await tablesPage.open();

    // step 3: Focus on #table1
    // step 4: Extract all rows (firstName, lastName, due amount)
    const rows = await tablesPage.getRows();

    // step 5: Find the person with the largest due amount
    const largest = rows.reduce((max, row) => (row.due > max.due ? row : max));

    // step 6: Verify the person's full name matches the value shown on the page
    // Assertion: the row showing that due amount carries the same first and last name
    const rowOnPage = tablesPage.getRowWithDue(largest.dueText);
    await expect.soft(rowOnPage, `Step 6: the row with due ${largest.dueText} shows first name`).toContainText(
      largest.firstName,
    );
    await expect.soft(rowOnPage, `Step 6: the row with due ${largest.dueText} shows last name`).toContainText(
      largest.lastName,
    );
  });
});
