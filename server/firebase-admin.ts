import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { getDatabase } from 'firebase-admin/database';
import { getStorage } from 'firebase-admin/storage';

function getServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
      throw new Error('Service account JSON is missing required fields.');
    }
    return { ...parsed, private_key: String(parsed.private_key).replace(/\\n/g, '\n') };
  } catch {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not valid service-account JSON.');
  }
}

export function getFirebaseAdminApp() {
  if (getApps().length) return getApps()[0]!;
  const serviceAccount = getServiceAccount();
  const projectId = process.env.FIREBASE_PROJECT_ID || 'visplay-edf7b';
  const databaseURL = process.env.FIREBASE_DATABASE_URL || 'https://visplay-edf7b-default-rtdb.firebaseio.com';
  const storageBucket = process.env.FIREBASE_STORAGE_BUCKET || 'visplay-edf7b.firebasestorage.app';
  const credential = serviceAccount ? cert(serviceAccount as any) : applicationDefault();
  return initializeApp({ credential, projectId, databaseURL, storageBucket });
}

export async function verifyFirebaseIdToken(idToken: string): Promise<DecodedIdToken> {
  if (!idToken || typeof idToken !== 'string') throw new Error('A Firebase ID token is required.');
  const decoded = await getAuth(getFirebaseAdminApp()).verifyIdToken(idToken, true);
  if (!decoded.email || decoded.email_verified !== true) {
    throw new Error('A verified email address is required.');
  }
  return decoded;
}

export async function deleteFirebaseAuthUserByEmail(email: string): Promise<boolean> {
  const target = email.trim().toLowerCase();
  if (!target) throw new Error('A valid email address is required.');
  const auth = getAuth(getFirebaseAdminApp());
  try {
    const user = await auth.getUserByEmail(target);
    await auth.deleteUser(user.uid);
    return true;
  } catch (error: any) {
    if (error?.code === 'auth/user-not-found') return false;
    throw new Error('Could not safely delete the Firebase sign-in identity.');
  }
}

export function getFirebaseAdminDatabase() {
  return getDatabase(getFirebaseAdminApp());
}

export function getFirebaseAdminStorage() {
  return getStorage(getFirebaseAdminApp());
}
