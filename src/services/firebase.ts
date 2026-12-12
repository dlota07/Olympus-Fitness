import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore, getFirestore, Firestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Olympus Fitness Gym - Firebase Configuration (supports optional VITE_FIREBASE_* overrides in Vercel)
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCrGF-Xh_ncpZpo14wOg6ZDZvszWD-uaEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "olympus-fitness-916c3.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "olympus-fitness-916c3",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "olympus-fitness-916c3.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "612858519157",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:612858519157:web:248bcb4f8eb2aa2797223c",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-7LFG117BES",
};

// Initialize Firebase App safely (avoids duplicate-app errors on hot reloads)
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Cloud Firestore with auto-detect long polling for rock-solid sync on Vercel, iOS Safari & mobile networks
let firestoreInstance: Firestore;
try {
  firestoreInstance = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true,
  });
} catch {
  firestoreInstance = getFirestore(app);
}

export const db = firestoreInstance;
export const auth = getAuth(app);

// Initialize Firebase Analytics safely (supported only in browser environment)
export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch((err) => {
      console.warn('Firebase analytics initialization skipped:', err);
    });
}
