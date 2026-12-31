export type AuthMode = 'signin' | 'signup';

export type AuthFormValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthFormErrors = Partial<Record<keyof AuthFormValues, string>>;

export const MIN_PASSWORD_LENGTH = 8;

// Deliberately simple: something@something.tld with no spaces. The Auth server
// is the real judge of whether an address is usable.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Valid form conditions
//   signin : email looks like an email AND password is not empty
//   signup : name not blank AND email looks like an email AND password has at
//            least 8 characters AND confirmation is identical to the password
// Name and email are trimmed before checking; the password is NEVER trimmed or
// altered (spaces can be part of it).
export function validateAuthForm(mode: AuthMode, values: AuthFormValues): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const email = values.email.trim();

  if (mode === 'signup' && values.fullName.trim().length === 0) {
    errors.fullName = 'Enter your full name.';
  }

  if (email.length === 0) errors.email = 'Enter your email address.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address.';

  if (values.password.length === 0) {
    errors.password = 'Enter your password.';
  } else if (mode === 'signup' && values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (mode === 'signup') {
    if (values.confirmPassword.length === 0) errors.confirmPassword = 'Confirm your password.';
    else if (values.confirmPassword !== values.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  return errors;
}
