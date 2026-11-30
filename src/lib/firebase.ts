import { getApp, getApps, initializeApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, setPersistence } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

// Firebase web configuration is public by design. Security is enforced by
// Authentication, Realtime Database rules, Storage rules and server checks.
const firebaseConfig = {
  apiKey: "AIzaSyA_g6zSNOCiZltXwoya34rjy0pF5t3yXcM",
  authDomain: "visplay-edf7b.firebaseapp.com",
  databaseURL: "https://visplay-edf7b-default-rtdb.firebaseio.com",
  projectId: "visplay-edf7b",
  storageBucket: "visplay-edf7b.firebasestorage.app",
  messagingSenderId: "71600829785",
  appId: "1:71600829785:web:705c7ee0bc549610354848",
  measurementId: "G-B588HWH0NQ",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const firebaseAuth = getAuth(app);
export const firebaseDatabase = getDatabase(app);
export const firebaseStorage = getStorage(app);

// Call during app startup before relying on a persisted browser session.
export const firebaseAuthPersistenceReady = setPersistence(firebaseAuth, browserLocalPersistence);

export default app;
