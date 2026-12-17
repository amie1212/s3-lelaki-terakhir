const MESSAGES = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-email': 'That email address is not valid.',
  'auth/email-already-in-use': 'An account with this email already exists. Log in instead.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Wait a minute and try again.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
  'auth/cancelled-popup-request': 'Google sign-in was cancelled.',
  'auth/popup-blocked': 'Your browser blocked the Google pop-up. Allow pop-ups for localhost.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'auth/configuration-not-found':
    'Authentication is not set up for this project yet. Open the Firebase console > Authentication > Get started.',
  'auth/operation-not-allowed':
    'That sign-in method is turned off. Enable Email/Password (or Google) in the Firebase console under Authentication > Sign-in method.',
  'auth/unauthorized-domain':
    'This domain is not allowed to sign in. Add localhost under Authentication > Settings > Authorized domains.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
    'The Firebase API key is not valid. Check VITE_FIREBASE_API_KEY in .env.local and restart the dev server.',
  'auth/user-not-found': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/missing-password': 'Enter your password.',
}

export function authErrorMessage(error) {
  return MESSAGES[error.code] ?? 'Something went wrong. Please try again.'
}
