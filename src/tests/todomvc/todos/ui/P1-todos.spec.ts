import { test, expect } from '@fixtures/todomvc/ui/gatekeeper.fixture';
import { TODO_NAMES, itemsLeftText } from '@data/todomvc/todosPage';

test.describe('TodoMVC', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ todoPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://todomvc.com/examples/react/dist/
    await todoPage.open();
  });

  test('TC15: TodoMVC - Add new todos', async ({ todoPage }) => {
    const todos = [TODO_NAMES.buyMilk, TODO_NAMES.buyGroceries];

    // step 3: Type "Buy milk" in the input and press Enter
    // step 4: Type "Buy groceries" in the input and press Enter
    await todoPage.addTodos(todos);

    // step 5: Verify the list has exactly 2 items
    // Assertion: the list holds 2 items
    await expect(todoPage.getTodoItems(), `Step 5: the list has exactly ${todos.length} items`).toHaveCount(todos.length);

    // step 6: Verify item texts are ["Buy milk", "Buy groceries"] in order
    // Assertion: the item texts, in order
    await expect(todoPage.getTodoLabels(), 'Step 6: item texts match the added todos in order').toHaveText(todos);
  });

  test('TC16: TodoMVC - Mark todo as completed', async ({ todoPage }) => {
    // step 3: Add a todo named "Buy milk"
    await todoPage.addTodo(TODO_NAMES.buyMilk);

    // step 4: Click the toggle checkbox of the "Buy milk" item
    await todoPage.toggleTodo(TODO_NAMES.buyMilk);

    // step 5: Verify the "Buy milk" toggle is in checked state
    // Assertion: the toggle is checked
    await expect(todoPage.getTodoToggle(TODO_NAMES.buyMilk), 'Step 5: the "Buy milk" toggle is checked').toBeChecked();

    // step 6: Verify footer shows "0 items left"
    // Assertion: footer count text
    await expect(todoPage.getItemsLeft(), `Step 6: footer shows "${itemsLeftText(0)}"`).toContainText(itemsLeftText(0));
  });

  test('TC17: TodoMVC - Delete a todo', async ({ todoPage }) => {
    // step 3: Add a todo named "Pay bills"
    await todoPage.addTodo(TODO_NAMES.payBills);

    // step 4: Hover on the "Pay bills" item
    // step 5: Click the "x" delete button that appears on hover
    await todoPage.deleteTodo(TODO_NAMES.payBills);

    // step 6: Verify "Pay bills" is no longer in the list
    // Assertion: no item named "Pay bills" is left
    await expect(todoPage.getTodoItem(TODO_NAMES.payBills), 'Step 6: "Pay bills" is no longer in the list').toHaveCount(0);
  });

  test('TC18: TodoMVC - Edit/rename a todo', async ({ todoPage }) => {
    // step 3: Add a todo named "Walk the dog"
    await todoPage.addTodo(TODO_NAMES.walkDog);

    // step 4: Double-click on the "Walk the dog" label
    // step 5: Clear the edit input and type "Walk the dog (30 min)"
    // step 6: Press Enter to save
    await todoPage.renameTodo(TODO_NAMES.walkDog, TODO_NAMES.walkDogRenamed);

    // step 7: Verify the todo label now displays "Walk the dog (30 min)"
    // Assertion: the label shows the new text
    await expect(
      todoPage.getTodoLabels(),
      `Step 7: the todo label displays "${TODO_NAMES.walkDogRenamed}"`,
    ).toHaveText([TODO_NAMES.walkDogRenamed]);
  });

  test('TC19: TodoMVC - Clear completed todos', async ({ todoPage }) => {
    // step 3: Add 3 todos: "Task A", "Task B", "Task C"
    await todoPage.addTodos([TODO_NAMES.taskA, TODO_NAMES.taskB, TODO_NAMES.taskC]);

    // step 4: Mark "Task B" as completed
    await todoPage.toggleTodo(TODO_NAMES.taskB);

    // step 5: Mark "Task C" as completed
    await todoPage.toggleTodo(TODO_NAMES.taskC);

    // step 6: Click "Clear completed" button
    await todoPage.clearCompleted();

    // step 7: Verify only "Task A" remains in the list
    // Assertion: the list holds exactly "Task A"
    await expect(todoPage.getTodoLabels(), 'Step 7: only "Task A" remains in the list').toHaveText([TODO_NAMES.taskA]);

    // step 8: Verify footer shows "1 item left"
    // Assertion: footer count text
    await expect(todoPage.getItemsLeft(), `Step 8: footer shows "${itemsLeftText(1)}"`).toContainText(itemsLeftText(1));
  });

  test('TC20: TodoMVC - Filter All/Active/Completed', async ({ todoPage }) => {
    // step 3: Add 2 todos: "Alpha", "Beta"
    await todoPage.addTodos([TODO_NAMES.alpha, TODO_NAMES.beta]);

    // step 4: Mark "Beta" as completed
    await todoPage.toggleTodo(TODO_NAMES.beta);

    // step 5: Click "Active" filter and verify only "Alpha" is visible
    await todoPage.filterBy('Active');
    // Assertion: only Alpha is listed
    await expect(todoPage.getTodoLabels(), 'Step 5: only "Alpha" is visible under Active').toHaveText([TODO_NAMES.alpha]);

    // step 6: Click "Completed" filter and verify only "Beta" is visible
    await todoPage.filterBy('Completed');
    // Assertion: only Beta is listed
    await expect(todoPage.getTodoLabels(), 'Step 6: only "Beta" is visible under Completed').toHaveText([TODO_NAMES.beta]);

    // step 7: Click "All" filter and verify both "Alpha" and "Beta" are visible
    await todoPage.filterBy('All');
    // Assertion: both are listed
    await expect(
      todoPage.getTodoLabels(),
      'Step 7: both "Alpha" and "Beta" are visible under All',
    ).toHaveText([TODO_NAMES.alpha, TODO_NAMES.beta]);
  });

  test('TC21: TodoMVC - Persistence across page refresh', async ({ todoPage }) => {
    // step 3: Add a todo named "Call mom"
    await todoPage.addTodo(TODO_NAMES.callMom);

    // step 4: Verify "Call mom" appears in the list
    // Assertion: the item is listed
    await expect(todoPage.getTodoItem(TODO_NAMES.callMom), 'Step 4: "Call mom" appears in the list').toHaveCount(1);

    // step 5: Reload the page
    await todoPage.reload();

    // step 6: Verify "Call mom" still exists in the list
    // Assertion: the item is still listed after the reload
    await expect(todoPage.getTodoItem(TODO_NAMES.callMom), 'Step 6: "Call mom" still exists in the list').toHaveCount(1);
  });

  test('TC22: TodoMVC - Toggle all', async ({ todoPage }) => {
    const todos = [TODO_NAMES.taskOne, TODO_NAMES.taskTwo];

    // step 3: Add 2 todos: "Task One", "Task Two"
    await todoPage.addTodos(todos);

    // step 4: Check the "toggle all" checkbox
    await todoPage.checkToggleAll();

    // step 5: Verify footer shows "0 items left"
    // Assertion: footer count text
    await expect(todoPage.getItemsLeft(), `Step 5: footer shows "${itemsLeftText(0)}"`).toContainText(itemsLeftText(0));

    // step 6: Uncheck the "toggle all" checkbox
    await todoPage.uncheckToggleAll();

    // step 7: Verify footer shows "2 items left"
    // Assertion: footer count text
    await expect(
      todoPage.getItemsLeft(),
      `Step 7: footer shows "${itemsLeftText(todos.length)}"`,
    ).toContainText(itemsLeftText(todos.length));
  });
});
