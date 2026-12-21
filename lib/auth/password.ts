export function isStrongPassword(password: string) {
  return password.length >= 10 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

export const WEAK_PASSWORD_MESSAGE =
  "Password must be at least 10 characters and include a letter and a number.";
