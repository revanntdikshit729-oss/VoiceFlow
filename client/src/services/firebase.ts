import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

// Client Firebase configuration from Vite environment variables
export const firebaseConfig = {
  apiKey: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FIREBASE_API_KEY) || '',
  authDomain: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN) || 'voiceflow-f53b8.firebaseapp.com',
  projectId: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FIREBASE_PROJECT_ID) || 'voiceflow-f53b8',
  storageBucket: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET) || 'voiceflow-f53b8.firebasestorage.app',
  messagingSenderId: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID) || '',
  appId: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FIREBASE_APP_ID) || '',
};

export const getMissingFirebaseKeys = (): string[] => {
  const missing: string[] = [];
  const key = (firebaseConfig.apiKey || '').trim();
  const msgSender = (firebaseConfig.messagingSenderId || '').trim();
  const appId = (firebaseConfig.appId || '').trim();

  if (!key || key === 'AIzaSy...' || key.includes('your_') || key.includes('placeholder')) {
    missing.push('VITE_FIREBASE_API_KEY');
  }
  if (!msgSender || msgSender.includes('your_') || msgSender.includes('placeholder')) {
    missing.push('VITE_FIREBASE_MESSAGING_SENDER_ID');
  }
  if (!appId || appId.includes('your_') || appId.includes('placeholder')) {
    missing.push('VITE_FIREBASE_APP_ID');
  }
  return missing;
};

export const isFirebaseConfigured = (): boolean => {
  const key = (firebaseConfig.apiKey || '').trim();
  const project = (firebaseConfig.projectId || '').trim();
  const domain = (firebaseConfig.authDomain || '').trim();

  // If apiKey is empty, placeholder, or contains dummy text
  if (!key || key === 'AIzaSy...' || key.includes('your_') || key.includes('placeholder')) {
    return false;
  }
  if (!project || project.includes('your_') || project.includes('placeholder')) {
    return false;
  }
  if (!domain || domain.includes('your_') || domain.includes('placeholder')) {
    return false;
  }
  return true;
};

export const isStorageConfigured = (): boolean => {
  return Boolean(
    isFirebaseConfigured() &&
    firebaseConfig.storageBucket &&
    storage !== null
  );
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (isFirebaseConfigured()) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    console.log('🔥 Firebase client initialized successfully for project:', firebaseConfig.projectId);
  } catch (error) {
    console.warn('⚠️ Error initializing Firebase client SDK (activating Demo Mode):', error);
  }
} else {
  console.info('ℹ️ Firebase configuration not provided or placeholders detected. VoiceFlow is active in Demo Mode.');
}

export { app, auth, db, storage };
