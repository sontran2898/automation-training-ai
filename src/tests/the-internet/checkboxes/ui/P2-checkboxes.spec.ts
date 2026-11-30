import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';
import { FIRST_CHECKBOX, SECOND_CHECKBOX } from '@data/the-internet/checkboxesPage';

test.describe('Checkboxes', { tag: '@e2e' }, () => {
  test('TC03: Checkboxes - Check to a box', async ({ checkboxesPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/checkboxes
    await checkboxesPage.open();

    // step 3: Check on checkbox 1
    await checkboxesPage.checkCheckbox(FIRST_CHECKBOX);

    // step 4: Verify checkbox 1 is checked
    // Assertion: checkbox 1 is checked
    await expect(checkboxesPage.getCheckbox(FIRST_CHECKBOX), 'Step 4: checkbox 1 is checked').toBeChecked();

    // step 5: Check on checkbox 2
    await checkboxesPage.checkCheckbox(SECOND_CHECKBOX);

    // step 6: Verify checkbox 2 is checked
    // Assertion: checkbox 2 is checked
    await expect(checkboxesPage.getCheckbox(SECOND_CHECKBOX), 'Step 6: checkbox 2 is checked').toBeChecked();
  });
});
