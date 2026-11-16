export interface LoginCredentials {
  username: string;
  password: string;
}

// Public demo credentials published on the login page itself, fixed by TC01.
export const validCredentials: LoginCredentials = {
  username: 'tomsmith',
  password: 'SuperSecretPassword!',
};

// TC02: the username is wrong on purpose, the password is the valid one.
export const invalidUsernameCredentials: LoginCredentials = {
  username: 'toms',
  password: 'SuperSecretPassword!',
};

// Wording observed by running the login manually, as TC02 step 6 asks.
export const invalidUsernameMessage = 'Your username is invalid!';
