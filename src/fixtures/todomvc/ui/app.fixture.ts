import { PlaywrightTestArgs } from "@playwright/test";
import { TodoPage } from "@pages/todomvc/TodoPage";

export type AppFixtures = {
  todoPage: TodoPage;
};

type AppDeps = PlaywrightTestArgs;

// TodoMVC is a public site, so the page object uses the plain page and needs no login.
export const appFixtures = {
  todoPage: async ({ page }: AppDeps, use: (r: TodoPage) => Promise<void>) => {
    await use(new TodoPage(page));
  },
};
