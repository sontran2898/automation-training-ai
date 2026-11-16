import { test, expect } from '@fixtures/the-internet/app.fixture';
import { invalidUsernameCredentials, invalidUsernameMessage, validCredentials } from '@data/the-internet/loginData';

test.describe('Form Authentication', () => {
  test('TC01: Form Authentication - Login successful with valid credentials', async ({ page, loginPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/login
    await loginPage.open();

    // Step 3: Fill in username with `tomsmith`
    // Step 4: Fill in password with `SuperSecretPassword!`
    // Step 5: Click on Login button
    await loginPage.login(validCredentials.username, validCredentials.password);

    // Step 6: Verify home page appears with message "You logged into a secure area!"
    // Assertion: the secure area page is shown
    await expect(page, 'Step 6: the secure area page appears after login').toHaveURL(/\/secure$/);
    // Assertion: the success message is shown
    await expect(
      loginPage.getFlashMessage(),
      'Step 6: flash message confirms the login',
    ).toContainText('You logged into a secure area!');
  });

  test('TC02: Form Authentication - Login fail with invalid credentials', async ({ loginPage }) => {
    // Step 1: Open browser (provided by the Playwright fixture)
    // Step 2: Navigate to https://the-internet.herokuapp.com/login
    await loginPage.open();

    // Step 3: Fill in username with `toms` (invalid)
    // Step 4: Fill in password with `SuperSecretPassword!`
    // Step 5: Click on Login button
    await loginPage.login(invalidUsernameCredentials.username, invalidUsernameCredentials.password);

    // Step 6: Verify error flash message appears (exact message verified manually first)
    // Assertion: the flash message is an error one
    await expect(loginPage.getFlashMessage(), 'Step 6: an error flash message appears').toHaveClass(/error/);
    // Assertion: the message wording matches what the manual run showed
    await expect(
      loginPage.getFlashMessage(),
      'Step 6: the error says the username is invalid',
    ).toContainText(invalidUsernameMessage);
  });
});
