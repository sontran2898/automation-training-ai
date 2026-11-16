import { test, expect } from '@fixtures/the-internet/app.fixture';

test.describe('Drag & Drop', () => {
  test('TC09: Drag & Drop columns', async ({ dragAndDropPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/drag_and_drop
    await dragAndDropPage.open();

    // Step 3: Drag #column-a onto #column-b
    await dragAndDropPage.dragColumnAOntoColumnB();

    // Step 4: Verify #column-a now shows text "B"
    // Assertion: column A now reads "B"
    await expect(dragAndDropPage.getColumnA(), 'Step 4: #column-a shows text "B"').toHaveText('B');
  });
});
