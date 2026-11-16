import { test, expect } from '@fixtures/the-internet/app.fixture';

test.describe('Dropdown', () => {
  test('TC04: Dropdown - Select single option', async ({ dropdownPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/dropdown
    await dropdownPage.open();

    // Step 3: Select "Option 1"
    await dropdownPage.selectOption('Option 1');

    // Step 4: Verify "Option 1" is selected
    // Assertion: the selected option reads "Option 1"
    await expect(dropdownPage.getSelectedOption(), 'Step 4: "Option 1" is selected').toHaveText('Option 1');
  });
});

test.describe('Dropdown (multi-select on JS Bin)', () => {
  test('TC05: Dropdown - Select multiple options', async ({ multiSelectPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://output.jsbin.com/osebed/2
    await multiSelectPage.open();

    // Step 3: Select "apple" and "banana" from #fruits
    await multiSelectPage.selectFruits(['apple', 'banana']);

    // Step 4: Verify both "Apple" and "Banana" are selected
    // Assertion: exactly Apple and Banana are selected
    await expect(
      multiSelectPage.getSelectedFruits(),
      'Step 4: both "Apple" and "Banana" are selected',
    ).toHaveText(['Apple', 'Banana']);
  });
});
