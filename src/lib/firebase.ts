import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

// Optional in-memory token fallback (primary persistence for username/password login is HttpOnly cookie)
let customAdminToken: string | null = null;

export function setCustomAdminToken(token: string | null) {
  customAdminToken = token;
}

export function getCustomAdminToken(): string | null {
  return customAdminToken;
}

export const signInWithGoogle = async () => {
  customAdminToken = null;
  return signInWithPopup(auth, googleAuthProvider);
};

export const logOut = async () => {
  customAdminToken = null;
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Requested-With': 'fetch' },
    });
  } catch {
    // ignore network failure during logout cleanup
  }
  if (auth.currentUser) {
    await signOut(auth);
  }
};

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (!headers.has('X-Requested-With')) {
    headers.set('X-Requested-With', 'fetch');
  }

  if (customAdminToken) {
    headers.set('Authorization', `Bearer ${customAdminToken}`);
    return fetch(input, { ...init, headers, credentials: 'include' });
  }

  await auth.authStateReady();
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    headers.set('Authorization', `Bearer ${token}`);
  }
  // Always send cookies so persistent HttpOnly username/password sessions work after refresh
  return fetch(input, { ...init, headers, credentials: 'include' });
}
