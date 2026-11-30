import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';
import { COLUMN_A_TEXT_AFTER_DRAG } from '@data/the-internet/dragAndDropPage';

test.describe('Drag & Drop', { tag: '@e2e' }, () => {
  test('TC09: Drag & Drop columns', async ({ dragAndDropPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/drag_and_drop
    await dragAndDropPage.open();

    // step 3: Drag #column-a onto #column-b
    await dragAndDropPage.dragColumnAOntoColumnB();

    // step 4: Verify #column-a now shows text "B"
    // Assertion: column A now reads "B"
    await expect(
      dragAndDropPage.getColumnA(),
      `Step 4: #column-a shows text "${COLUMN_A_TEXT_AFTER_DRAG}"`,
    ).toHaveText(COLUMN_A_TEXT_AFTER_DRAG);
  });
});
