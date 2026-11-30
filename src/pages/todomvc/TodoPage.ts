import { BasePage } from "@pages/base/BasePage";
import { Locator, Page } from "@playwright/test";
import { TODO_APP_PATH } from "@data/todomvc/todosPage";

export type TodoFilter = "All" | "Active" | "Completed";

export class TodoPage extends BasePage {
  // The new-todo and edit inputs share one data-testid, so they are told apart by their accessible names.
  private readonly pageLocators = {
    newTodoTextbox: (page: Page) =>
      page.getByRole("textbox", { name: "New Todo Input" }),
    editTodoTextbox: (page: Page) =>
      page.getByRole("textbox", { name: "Edit todo" }),
    todoItemList: (page: Page) => page.getByTestId("todo-item"),
    todoLabelList: (page: Page) =>
      page.getByTestId("todo-item").getByTestId("todo-item-label"),
    todoItemRow: (page: Page, text: string) =>
      page.getByTestId("todo-item").filter({
        has: page.getByTestId("todo-item-label").getByText(text, { exact: true }),
      }),
    toggleAllCheckbox: (page: Page) => page.getByTestId("toggle-all"),
    itemsLeftLabel: (page: Page) =>
      page.getByTestId("footer").locator(".todo-count"),
    filterNav: (page: Page) => page.getByTestId("footer-navigation"),
    clearCompletedBtn: (page: Page) =>
      page.getByRole("button", { name: "Clear completed" }),
    headingLabel: (page: Page) => page.getByRole("heading", { level: 1 }),
  };

  public element = this.createLocatorGetter(this.pageLocators);

  async open(): Promise<void> {
    await this.navigateTo(TODO_APP_PATH);
    await this.expectVisible(this.element("newTodoTextbox"), "[open] new todo input");
  }

  async reload(): Promise<void> {
    await this.page.reload();
    await this.expectVisible(this.element("newTodoTextbox"), "[reload] new todo input");
  }

  async addTodo(text: string): Promise<void> {
    await this.fillWithLog(this.element("newTodoTextbox"), text);
    await this.element("newTodoTextbox").press("Enter");
  }

  async addTodos(texts: string[]): Promise<void> {
    for (const text of texts) {
      await this.addTodo(text);
    }
  }

  async toggleTodo(text: string): Promise<void> {
    await this.clickWithLog(this.getTodoToggle(text));
  }

  async deleteTodo(text: string): Promise<void> {
    const item = this.getTodoItem(text);
    await item.hover();
    await this.clickWithLog(item.getByRole("button", { name: "Delete todo" }));
  }

  async renameTodo(text: string, newText: string): Promise<void> {
    await this.getTodoItem(text).getByTestId("todo-item-label").dblclick();
    await this.fillWithLog(this.element("editTodoTextbox"), newText);
    await this.element("editTodoTextbox").press("Enter");
  }

  async checkToggleAll(): Promise<void> {
    await this.element("toggleAllCheckbox").check();
  }

  async uncheckToggleAll(): Promise<void> {
    await this.element("toggleAllCheckbox").uncheck();
  }

  async clearCompleted(): Promise<void> {
    await this.clickWithLog(this.element("clearCompletedBtn"));
  }

  async filterBy(filter: TodoFilter): Promise<void> {
    await this.clickWithLog(
      this.element("filterNav").getByRole("link", { name: filter, exact: true }),
    );
  }

  getTodoItems(): Locator {
    return this.element("todoItemList");
  }

  getTodoLabels(): Locator {
    return this.element("todoLabelList");
  }

  getTodoItem(text: string): Locator {
    return this.element("todoItemRow")(text);
  }

  getTodoToggle(text: string): Locator {
    return this.getTodoItem(text).getByTestId("todo-item-toggle");
  }

  getItemsLeft(): Locator {
    return this.element("itemsLeftLabel");
  }

  getHeading(): Locator {
    return this.element("headingLabel");
  }

  async takeFullPageScreenshot(filePath: string): Promise<void> {
    await this.page.screenshot({ path: filePath, fullPage: true });
  }

  async takeHeadingScreenshot(filePath: string): Promise<void> {
    await this.element("headingLabel").screenshot({ path: filePath });
  }
}
