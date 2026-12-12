import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Olympus Fitness Gym - Firebase Configuration provided by user
export const firebaseConfig = {
  apiKey: "AIzaSyCrGF-Xh_ncpZpo14wOg6ZDZvszWD-uaEY",
  authDomain: "olympus-fitness-916c3.firebaseapp.com",
  projectId: "olympus-fitness-916c3",
  storageBucket: "olympus-fitness-916c3.firebasestorage.app",
  messagingSenderId: "612858519157",
  appId: "1:612858519157:web:248bcb4f8eb2aa2797223c",
  measurementId: "G-7LFG117BES"
};

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore & Firebase Auth
export const db = getFirestore(app);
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
