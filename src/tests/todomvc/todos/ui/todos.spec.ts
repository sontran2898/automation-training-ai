import { test, expect } from '@fixtures/todomvc/app.fixture';

test.describe('TodoMVC', () => {
  test.beforeEach(async ({ todoPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://todomvc.com/examples/react/dist/
    await todoPage.open();
  });

  test('TC15: TodoMVC - Add new todos', async ({ todoPage }) => {
    // Step 3: Type "Buy milk" in the input and press Enter
    // Step 4: Type "Buy groceries" in the input and press Enter
    await todoPage.addTodos(['Buy milk', 'Buy groceries']);

    // Step 5: Verify the list has exactly 2 items
    // Assertion: the list holds 2 items
    await expect(todoPage.getTodoItems(), 'Step 5: the list has exactly 2 items').toHaveCount(2);

    // Step 6: Verify item texts are ["Buy milk", "Buy groceries"] in order
    // Assertion: the item texts, in order
    await expect(todoPage.getTodoLabels(), 'Step 6: item texts are ["Buy milk", "Buy groceries"] in order').toHaveText([
      'Buy milk',
      'Buy groceries',
    ]);
  });

  test('TC16: TodoMVC - Mark todo as completed', async ({ todoPage }) => {
    // Step 3: Add a todo named "Buy milk"
    await todoPage.addTodo('Buy milk');

    // Step 4: Click the toggle checkbox of the "Buy milk" item
    await todoPage.toggleTodo('Buy milk');

    // Step 5: Verify the "Buy milk" toggle is in checked state
    // Assertion: the toggle is checked
    await expect(todoPage.getTodoToggle('Buy milk'), 'Step 5: the "Buy milk" toggle is checked').toBeChecked();

    // Step 6: Verify footer shows "0 items left"
    // Assertion: footer count text
    await expect(todoPage.getItemsLeft(), 'Step 6: footer shows "0 items left"').toContainText('0 items left');
  });

  test('TC17: TodoMVC - Delete a todo', async ({ todoPage }) => {
    // Step 3: Add a todo named "Pay bills"
    await todoPage.addTodo('Pay bills');

    // Step 4: Hover on the "Pay bills" item
    // Step 5: Click the "×" delete button that appears on hover
    await todoPage.deleteTodo('Pay bills');

    // Step 6: Verify "Pay bills" is no longer in the list
    // Assertion: no item named "Pay bills" is left
    await expect(todoPage.getTodoItem('Pay bills'), 'Step 6: "Pay bills" is no longer in the list').toHaveCount(0);
  });

  test('TC18: TodoMVC - Edit/rename a todo', async ({ todoPage }) => {
    // Step 3: Add a todo named "Walk the dog"
    await todoPage.addTodo('Walk the dog');

    // Step 4: Double-click on the "Walk the dog" label
    // Step 5: Clear the edit input and type "Walk the dog (30 min)"
    // Step 6: Press Enter to save
    await todoPage.renameTodo('Walk the dog', 'Walk the dog (30 min)');

    // Step 7: Verify the todo label now displays "Walk the dog (30 min)"
    // Assertion: the label shows the new text
    await expect(todoPage.getTodoLabels(), 'Step 7: the todo label displays "Walk the dog (30 min)"').toHaveText([
      'Walk the dog (30 min)',
    ]);
  });

  test('TC19: TodoMVC - Clear completed todos', async ({ todoPage }) => {
    // Step 3: Add 3 todos: "Task A", "Task B", "Task C"
    await todoPage.addTodos(['Task A', 'Task B', 'Task C']);

    // Step 4: Mark "Task B" as completed
    await todoPage.toggleTodo('Task B');

    // Step 5: Mark "Task C" as completed
    await todoPage.toggleTodo('Task C');

    // Step 6: Click "Clear completed" button
    await todoPage.clearCompleted();

    // Step 7: Verify only "Task A" remains in the list
    // Assertion: the list holds exactly "Task A"
    await expect(todoPage.getTodoLabels(), 'Step 7: only "Task A" remains in the list').toHaveText(['Task A']);

    // Step 8: Verify footer shows "1 item left"
    // Assertion: footer count text
    await expect(todoPage.getItemsLeft(), 'Step 8: footer shows "1 item left"').toContainText('1 item left');
  });

  test('TC20: TodoMVC - Filter All/Active/Completed', async ({ todoPage }) => {
    // Step 3: Add 2 todos: "Alpha", "Beta"
    await todoPage.addTodos(['Alpha', 'Beta']);

    // Step 4: Mark "Beta" as completed
    await todoPage.toggleTodo('Beta');

    // Step 5: Click "Active" filter and verify only "Alpha" is visible
    await todoPage.filterBy('Active');
    // Assertion: only Alpha is listed
    await expect(todoPage.getTodoLabels(), 'Step 5: only "Alpha" is visible under Active').toHaveText(['Alpha']);

    // Step 6: Click "Completed" filter and verify only "Beta" is visible
    await todoPage.filterBy('Completed');
    // Assertion: only Beta is listed
    await expect(todoPage.getTodoLabels(), 'Step 6: only "Beta" is visible under Completed').toHaveText(['Beta']);

    // Step 7: Click "All" filter and verify both "Alpha" and "Beta" are visible
    await todoPage.filterBy('All');
    // Assertion: both are listed
    await expect(todoPage.getTodoLabels(), 'Step 7: both "Alpha" and "Beta" are visible under All').toHaveText([
      'Alpha',
      'Beta',
    ]);
  });

  test('TC21: TodoMVC - Persistence across page refresh', async ({ todoPage }) => {
    // Step 3: Add a todo named "Call mom"
    await todoPage.addTodo('Call mom');

    // Step 4: Verify "Call mom" appears in the list
    // Assertion: the item is listed
    await expect(todoPage.getTodoItem('Call mom'), 'Step 4: "Call mom" appears in the list').toHaveCount(1);

    // Step 5: Reload the page
    await todoPage.reload();

    // Step 6: Verify "Call mom" still exists in the list
    // Assertion: the item is still listed after the reload
    await expect(todoPage.getTodoItem('Call mom'), 'Step 6: "Call mom" still exists in the list').toHaveCount(1);
  });

  test('TC22: TodoMVC - Toggle all', async ({ todoPage }) => {
    // Step 3: Add 2 todos: "Task One", "Task Two"
    await todoPage.addTodos(['Task One', 'Task Two']);

    // Step 4: Check the "toggle all" checkbox (first <input type="checkbox"> inside <main>)
    await todoPage.checkToggleAll();

    // Step 5: Verify footer shows "0 items left"
    // Assertion: footer count text
    await expect(todoPage.getItemsLeft(), 'Step 5: footer shows "0 items left"').toContainText('0 items left');

    // Step 6: Uncheck the "toggle all" checkbox
    await todoPage.uncheckToggleAll();

    // Step 7: Verify footer shows "2 items left"
    // Assertion: footer count text
    await expect(todoPage.getItemsLeft(), 'Step 7: footer shows "2 items left"').toContainText('2 items left');
  });
});
