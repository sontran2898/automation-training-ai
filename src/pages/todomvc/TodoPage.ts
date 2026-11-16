import type { Locator, Page } from '@playwright/test';
import { todoMvcUrl } from '@data/todomvc/todosData';

export type TodoFilter = 'All' | 'Active' | 'Completed';

export class TodoPage {
  private readonly newTodoInput: Locator;
  private readonly editTodoInput: Locator;
  private readonly todoItems: Locator;
  private readonly toggleAllCheckbox: Locator;
  private readonly itemsLeft: Locator;
  private readonly filterLinks: Locator;
  private readonly clearCompletedButton: Locator;

  constructor(private readonly page: Page) {
    // The new-todo and edit inputs share one data-testid, so they are told apart by their accessible names.
    this.newTodoInput = page.getByRole('textbox', { name: 'New Todo Input' });
    this.editTodoInput = page.getByRole('textbox', { name: 'Edit todo' });
    this.todoItems = page.getByTestId('todo-item');
    this.toggleAllCheckbox = page.getByTestId('toggle-all');
    this.itemsLeft = page.getByTestId('footer').locator('.todo-count');
    this.filterLinks = page.getByTestId('footer-navigation');
    this.clearCompletedButton = page.getByRole('button', { name: 'Clear completed' });
  }

  async open(): Promise<void> {
    await this.page.goto(todoMvcUrl);
    await this.newTodoInput.waitFor({ state: 'visible' });
  }

  async reload(): Promise<void> {
    await this.page.reload();
    await this.newTodoInput.waitFor({ state: 'visible' });
  }

  async addTodo(text: string): Promise<void> {
    await this.newTodoInput.fill(text);
    await this.newTodoInput.press('Enter');
  }

  async addTodos(texts: string[]): Promise<void> {
    for (const text of texts) {
      await this.addTodo(text);
    }
  }

  async toggleTodo(text: string): Promise<void> {
    await this.getTodoToggle(text).click();
  }

  async deleteTodo(text: string): Promise<void> {
    const item = this.getTodoItem(text);
    await item.hover();
    await item.getByRole('button', { name: 'Delete todo' }).click();
  }

  async renameTodo(text: string, newText: string): Promise<void> {
    await this.getTodoItem(text).getByTestId('todo-item-label').dblclick();
    await this.editTodoInput.fill(newText);
    await this.editTodoInput.press('Enter');
  }

  async checkToggleAll(): Promise<void> {
    await this.toggleAllCheckbox.check();
  }

  async uncheckToggleAll(): Promise<void> {
    await this.toggleAllCheckbox.uncheck();
  }

  async clearCompleted(): Promise<void> {
    await this.clearCompletedButton.click();
  }

  async filterBy(filter: TodoFilter): Promise<void> {
    await this.filterLinks.getByRole('link', { name: filter, exact: true }).click();
  }

  getTodoItems(): Locator {
    return this.todoItems;
  }

  getTodoLabels(): Locator {
    return this.todoItems.getByTestId('todo-item-label');
  }

  getTodoItem(text: string): Locator {
    return this.todoItems.filter({ has: this.page.getByTestId('todo-item-label').getByText(text, { exact: true }) });
  }

  getTodoToggle(text: string): Locator {
    return this.getTodoItem(text).getByTestId('todo-item-toggle');
  }

  getItemsLeft(): Locator {
    return this.itemsLeft;
  }
}
