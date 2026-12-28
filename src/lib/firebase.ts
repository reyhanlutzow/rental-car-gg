import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

// Custom username/password admin token kept strictly in JS memory (never localStorage/sessionStorage)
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
  if (auth.currentUser) {
    await signOut(auth);
  }
};

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (customAdminToken) {
    headers.set('Authorization', `Bearer ${customAdminToken}`);
    return fetch(input, { ...init, headers });
  }

  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Silakan masuk terlebih dahulu.');
  }
  const token = await user.getIdToken();
  headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, headers });
}
