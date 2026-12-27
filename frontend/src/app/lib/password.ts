/** The same rule as the server, so the answer is immediate. */
export const checkPassword = (password: string) => {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[a-z]/i.test(password) || !/\d/.test(password)) return 'Include at least one letter and one number.';
  return new TextEncoder().encode(password).length > 72 && 'Use a shorter password.';
};
