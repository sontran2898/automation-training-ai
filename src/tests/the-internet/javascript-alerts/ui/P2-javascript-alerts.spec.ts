import { test, expect } from '@fixtures/the-internet/ui/gatekeeper.fixture';
import {
  JS_ALERT_MESSAGE,
  JS_ALERT_RESULT,
  JS_CONFIRM_CANCEL_RESULT,
  JS_CONFIRM_MESSAGE,
  JS_CONFIRM_OK_RESULT,
  JS_PROMPT_MESSAGE,
  JS_PROMPT_TEXT,
  jsPromptResult,
} from '@data/the-internet/javascriptAlertsPage';

test.describe('JavaScript Alerts', { tag: '@e2e' }, () => {
  test.beforeEach(async ({ javascriptAlertsPage }) => {
    // step 1: Open browser (provided by the Playwright fixture)
    // step 2: Navigate to https://the-internet.herokuapp.com/javascript_alerts
    await javascriptAlertsPage.open();
  });

  test('TC25: JavaScript Alert - Accept alert', async ({ javascriptAlertsPage }) => {
    // step 3: Click on "Click for JS Alert" button
    // step 5: Accept the alert (done together with step 3 so the message can be read first)
    const message = await javascriptAlertsPage.clickJsAlertAndAccept();

    // step 4: Verify alert message is "I am a JS Alert"
    // Assertion: the alert said exactly that
    expect(message, `Step 4: alert message is "${JS_ALERT_MESSAGE}"`).toBe(JS_ALERT_MESSAGE);

    // step 6: Verify result text "You successfully clicked an alert" is visible
    // Assertion: the result text is shown
    await expect(javascriptAlertsPage.getResult(), 'Step 6: the result text is visible').toBeVisible();
    await expect(javascriptAlertsPage.getResult(), `Step 6: result text is "${JS_ALERT_RESULT}"`).toHaveText(
      JS_ALERT_RESULT,
    );
  });

  test('TC26: JavaScript Confirm - Cancel', async ({ javascriptAlertsPage }) => {
    // step 3: Click on "Click for JS Confirm" button
    // step 5: Dismiss (Cancel) the confirm (done together with step 3 so the message can be read first)
    const message = await javascriptAlertsPage.clickJsConfirmAndRespond('dismiss');

    // step 4: Verify confirm message is "I am a JS Confirm"
    // Assertion: the confirm said exactly that
    expect(message, `Step 4: confirm message is "${JS_CONFIRM_MESSAGE}"`).toBe(JS_CONFIRM_MESSAGE);

    // step 6: Verify result text "You clicked: Cancel" is visible
    // Assertion: the result text is shown
    await expect(javascriptAlertsPage.getResult(), 'Step 6: the result text is visible').toBeVisible();
    await expect(
      javascriptAlertsPage.getResult(),
      `Step 6: result text is "${JS_CONFIRM_CANCEL_RESULT}"`,
    ).toHaveText(JS_CONFIRM_CANCEL_RESULT);
  });

  test('TC27: JavaScript Confirm - OK', async ({ javascriptAlertsPage }) => {
    // step 3: Click on "Click for JS Confirm" button
    // step 5: Accept (OK) the confirm (done together with step 3 so the message can be read first)
    const message = await javascriptAlertsPage.clickJsConfirmAndRespond('accept');

    // step 4: Verify confirm message is "I am a JS Confirm"
    // Assertion: the confirm said exactly that
    expect(message, `Step 4: confirm message is "${JS_CONFIRM_MESSAGE}"`).toBe(JS_CONFIRM_MESSAGE);

    // step 6: Verify result text "You clicked: Ok" is visible (the page writes "Ok", not "OK")
    // Assertion: the result text is shown
    await expect(javascriptAlertsPage.getResult(), 'Step 6: the result text is visible').toBeVisible();
    await expect(javascriptAlertsPage.getResult(), `Step 6: result text is "${JS_CONFIRM_OK_RESULT}"`).toHaveText(
      JS_CONFIRM_OK_RESULT,
    );
  });

  test('TC28: JavaScript Prompt - Enter text', async ({ javascriptAlertsPage }) => {
    // step 3: Click on "Click for JS Prompt" button
    // step 5: Enter text "Hello World" and accept the prompt (done together with step 3 so the message can be read first)
    const message = await javascriptAlertsPage.clickJsPromptAndAccept(JS_PROMPT_TEXT);

    // step 4: Verify prompt message is "I am a JS prompt"
    // Assertion: the prompt said exactly that
    expect(message, `Step 4: prompt message is "${JS_PROMPT_MESSAGE}"`).toBe(JS_PROMPT_MESSAGE);

    // step 6: Verify result text "You entered: Hello World" is visible
    // Assertion: the result text is shown
    await expect(javascriptAlertsPage.getResult(), 'Step 6: the result text is visible').toBeVisible();
    await expect(
      javascriptAlertsPage.getResult(),
      `Step 6: result text is "${jsPromptResult(JS_PROMPT_TEXT)}"`,
    ).toHaveText(jsPromptResult(JS_PROMPT_TEXT));
  });
});
