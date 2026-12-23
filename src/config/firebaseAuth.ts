import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from './firebase';

export const DRIVE_APPDATA_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';

// Held strictly in memory for the current session (never persisted in plain localStorage)
let sessionDriveAccessToken: string | null = null;

export function getSessionDriveAccessToken(): string | null {
  return sessionDriveAccessToken;
}

export async function signInWithGoogleAndDrive(): Promise<{
  user: User;
  driveAccessToken: string | null;
}> {
  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  provider.addScope(DRIVE_APPDATA_SCOPE);
  provider.setCustomParameters({ prompt: 'select_account' });

  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  sessionDriveAccessToken = credential?.accessToken ?? null;

  // Ensure /users/{uid} exists per validated firestore.rules (MEMBER + ACTIVE on create)
  try {
    const db = getFirebaseDb();
    const userRef = doc(db, 'users', result.user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        displayName: (result.user.displayName || 'Goshen Member').slice(0, 80),
        houseName: 'Bethany Valley House',
        role: 'MEMBER',
        standing: 'ACTIVE',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch {
    // Non-blocking: local-first portal continues working even offline
  }

  return {
    user: result.user,
    driveAccessToken: sessionDriveAccessToken,
  };
}

export async function signOutFirebase(): Promise<void> {
  sessionDriveAccessToken = null;
  await signOut(getFirebaseAuth());
}

export function subscribeFirebaseUser(callback: (user: User | null) => void): () => void {
  try {
    return onAuthStateChanged(getFirebaseAuth(), callback);
  } catch {
    callback(null);
    return () => undefined;
  }
}
