// Files written by TC23, stored in the git-ignored screenshots/ folder.
export const FULL_PAGE_FILE = "screenshot.png";
export const ELEMENT_FILE = "element.png";

// A short viewport, so the todo list is taller than the viewport and a full-page shot has below-fold content.
export const SMALL_VIEWPORT = { width: 1280, height: 500 };

// Enough todos to push the page below the fold of SMALL_VIEWPORT.
export const FILLER_TODOS = [
  "Screenshot todo 1",
  "Screenshot todo 2",
  "Screenshot todo 3",
  "Screenshot todo 4",
  "Screenshot todo 5",
  "Screenshot todo 6",
  "Screenshot todo 7",
  "Screenshot todo 8",
];

// TC23 steps 5-6: the test that fails on purpose and its own Playwright config.
export const INTENTIONAL_FAILURE_TITLE = "TC23: Failure screenshot is captured on failure";
export const INTENTIONAL_FAILURE_CONFIG = "playwright.intentional-failure.config.ts";
export const WRONG_FOOTER_TEXT = "999 items left";
