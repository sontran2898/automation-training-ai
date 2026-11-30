// Messages and result texts of TC25-TC28.
export const JS_ALERT_MESSAGE = "I am a JS Alert";
export const JS_ALERT_RESULT = "You successfully clicked an alert";

export const JS_CONFIRM_MESSAGE = "I am a JS Confirm";
export const JS_CONFIRM_CANCEL_RESULT = "You clicked: Cancel";
// The page writes "Ok" (not "OK") after the confirm is accepted; TC27 wording follows the page.
export const JS_CONFIRM_OK_RESULT = "You clicked: Ok";

export const JS_PROMPT_MESSAGE = "I am a JS prompt";
export const JS_PROMPT_TEXT = "Hello World";

export function jsPromptResult(text: string): string {
  return `You entered: ${text}`;
}
