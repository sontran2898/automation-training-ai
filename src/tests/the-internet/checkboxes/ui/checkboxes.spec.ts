import { test, expect } from '@fixtures/the-internet/app.fixture';

test.describe('Checkboxes', () => {
  test('TC03: Checkboxes - Check to a box', async ({ checkboxesPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/checkboxes
    await checkboxesPage.open();

    // Step 3: Check on checkbox 1
    await checkboxesPage.checkCheckbox(1);

    // Step 4: Verify checkbox 1 is checked
    // Assertion: checkbox 1 is checked
    await expect(checkboxesPage.getCheckbox(1), 'Step 4: checkbox 1 is checked').toBeChecked();

    // Step 5: Check on checkbox 2
    await checkboxesPage.checkCheckbox(2);

    // Step 6: Verify checkbox 2 is checked
    // Assertion: checkbox 2 is checked
    await expect(checkboxesPage.getCheckbox(2), 'Step 6: checkbox 2 is checked').toBeChecked();
  });
});
