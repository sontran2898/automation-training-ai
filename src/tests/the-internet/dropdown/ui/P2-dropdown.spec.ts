import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';
import { FRUITS_SELECTED_LABELS, FRUITS_TO_SELECT, SINGLE_OPTION } from '@data/the-internet/dropdownPage';

test.describe('Dropdown', { tag: '@e2e' }, () => {
  test('TC04: Dropdown - Select single option', async ({ dropdownPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/dropdown
    await dropdownPage.open();

    // step 3: Select "Option 1"
    await dropdownPage.selectOption(SINGLE_OPTION);

    // step 4: Verify "Option 1" is selected
    // Assertion: the selected option reads "Option 1"
    await expect(dropdownPage.getSelectedOption(), `Step 4: "${SINGLE_OPTION}" is selected`).toHaveText(SINGLE_OPTION);
  });
});

test.describe('Dropdown (multi-select on JS Bin)', { tag: '@e2e' }, () => {
  test('TC05: Dropdown - Select multiple options', async ({ multiSelectPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://output.jsbin.com/osebed/2
    await multiSelectPage.open();

    // step 3: Select "apple" and "banana" from #fruits
    await multiSelectPage.selectFruits(FRUITS_TO_SELECT);

    // step 4: Verify both "Apple" and "Banana" are selected
    // Assertion: exactly Apple and Banana are selected
    await expect(
      multiSelectPage.getSelectedFruits(),
      'Step 4: both "Apple" and "Banana" are selected',
    ).toHaveText(FRUITS_SELECTED_LABELS);
  });
});
