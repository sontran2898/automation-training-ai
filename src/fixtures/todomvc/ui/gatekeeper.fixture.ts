import { test as base } from "@playwright/test";
import { AppFixtures, appFixtures } from "./app.fixture";

export type GatekeeperFixtures = AppFixtures;

export const test = base.extend<AppFixtures>({
  ...appFixtures,
});

export { expect } from "@playwright/test";
