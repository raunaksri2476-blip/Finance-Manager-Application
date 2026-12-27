export const PASSWORD_HINT = 'At least 10 characters with a letter and a number.';

/** The same rule as the server, so the answer is immediate. The server also refuses common passwords. */
export const checkPassword = (password: string) => {
  if (password.length < 10) return 'Use at least 10 characters.';
  if (!/[a-z]/i.test(password) || !/\d/.test(password)) return 'Include at least one letter and one number.';
  return new TextEncoder().encode(password).length > 72 && 'Use a shorter password.';
};
