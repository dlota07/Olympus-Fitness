import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  User,
  AttendanceRecord,
  ProductItem,
  SaleTransaction,
  PaymentSubmission,
  GymSettings,
  WorkoutSessionPlan,
  BMIRecord,
  LoyaltyReward,
} from '../types';

export const FIRESTORE_COLLECTIONS = {
  USERS: 'olympus_users',
  ATTENDANCE: 'olympus_attendance',
  PRODUCTS: 'olympus_products',
  SALES: 'olympus_sales',
  PAYMENTS: 'olympus_payments',
  SETTINGS: 'olympus_settings',
  WORKOUTS: 'olympus_workouts',
  BMI: 'olympus_bmi',
  REWARDS: 'olympus_rewards',
};

export type SyncStatus = 'connecting' | 'connected' | 'syncing' | 'error' | 'offline';

export interface SyncState {
  status: SyncStatus;
  lastSyncedAt: string | null;
  errorMessage: string | null;
  projectId: string;
}

let syncState: SyncState = {
  status: 'connecting',
  lastSyncedAt: null,
  errorMessage: null,
  projectId: 'olympus-fitness-916c3',
};

const listeners: ((state: SyncState) => void)[] = [];

export function subscribeToSyncStatus(listener: (state: SyncState) => void) {
  listeners.push(listener);
  listener({ ...syncState });
  return () => {
    const idx = listeners.indexOf(listener);
    if (idx !== -1) listeners.splice(idx, 1);
  };
}

function updateSyncStatus(patch: Partial<SyncState>) {
  syncState = { ...syncState, ...patch };
  listeners.forEach((l) => l({ ...syncState }));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('olympus-firebase-status', { detail: syncState }));
  }
}

export function getSyncStatus(): SyncState {
  return { ...syncState };
}

// Deeply strip undefined values across objects AND nested arrays so Firestore setDoc never throws on optional fields
function sanitizeForFirestore<T>(input: T): T {
  if (Array.isArray(input)) {
    return input
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const cleaned: Record<string, any> = {};
    Object.entries(input as Record<string, any>).forEach(([key, value]) => {
      if (value !== undefined) {
        cleaned[key] = sanitizeForFirestore(value);
      }
    });
    return cleaned as T;
  }
  return input;
}

// Helpers to save individual records to Firestore in real-time
export async function firestoreSaveUser(user: User): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, user.id);
    // Use overwrite (not merge) with sanitized payload so cleared fields like assignedCoachId are actually removed
    await setDoc(ref, sanitizeForFirestore(user));
    updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
  } catch (err: any) {
    console.warn('[Firestore] Error saving user:', err);
    updateSyncStatus({ status: 'error', errorMessage: err?.message || 'Failed saving user to Firestore' });
  }
}

export async function firestoreSaveAttendance(record: AttendanceRecord): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.ATTENDANCE, record.id);
    await setDoc(ref, sanitizeForFirestore(record), { merge: true });
    updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
  } catch (err: any) {
    console.warn('[Firestore] Error saving attendance:', err);
    updateSyncStatus({ status: 'error', errorMessage: err?.message || 'Failed saving attendance to Firestore' });
  }
}

export async function firestoreSaveProduct(product: ProductItem): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.PRODUCTS, product.id);
    await setDoc(ref, sanitizeForFirestore(product), { merge: true });
    updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
  } catch (err: any) {
    console.warn('[Firestore] Error saving product:', err);
    updateSyncStatus({ status: 'error', errorMessage: err?.message || 'Failed saving product to Firestore' });
  }
}

export async function firestoreDeleteProduct(id: string): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.PRODUCTS, id);
    await deleteDoc(ref);
    updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
  } catch (err: any) {
    console.warn('[Firestore] Error deleting product:', err);
  }
}

export async function firestoreSaveSale(sale: SaleTransaction): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.SALES, sale.id);
    await setDoc(ref, sanitizeForFirestore(sale), { merge: true });
    updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
  } catch (err: any) {
    console.warn('[Firestore] Error saving sale:', err);
  }
}

export async function firestoreSavePayment(payment: PaymentSubmission): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.PAYMENTS, payment.id);
    await setDoc(ref, sanitizeForFirestore(payment), { merge: true });
    updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
  } catch (err: any) {
    console.warn('[Firestore] Error saving payment submission:', err);
  }
}

export async function firestoreSaveWorkout(workout: WorkoutSessionPlan): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.WORKOUTS, workout.id);
    await setDoc(ref, sanitizeForFirestore(workout), { merge: true });
    updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
  } catch (err: any) {
    console.warn('[Firestore] Error saving workout plan:', err);
  }
}

export async function firestoreDeleteWorkout(id: string): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.WORKOUTS, id);
    await deleteDoc(ref);
  } catch (err: any) {
    console.warn('[Firestore] Error deleting workout:', err);
  }
}

export async function firestoreSaveBMIRecord(bmi: BMIRecord): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.BMI, bmi.id);
    await setDoc(ref, sanitizeForFirestore(bmi), { merge: true });
    updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
  } catch (err: any) {
    console.warn('[Firestore] Error saving BMI record:', err);
  }
}

export async function firestoreSaveReward(reward: LoyaltyReward): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.REWARDS, reward.id);
    await setDoc(ref, sanitizeForFirestore(reward), { merge: true });
    updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
  } catch (err: any) {
    console.warn('[Firestore] Error saving reward:', err);
  }
}

export async function firestoreDeleteReward(id: string): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.REWARDS, id);
    await deleteDoc(ref);
  } catch (err: any) {
    console.warn('[Firestore] Error deleting reward:', err);
  }
}

export async function firestoreSaveSettings(settings: GymSettings): Promise<void> {
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.SETTINGS, 'primary_config');
    await setDoc(ref, sanitizeForFirestore(settings), { merge: true });
    updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
  } catch (err: any) {
    console.warn('[Firestore] Error saving settings:', err);
  }
}

// Push all current local data up to Firestore (bulk sync / initialization)
export async function pushAllLocalDataToFirestore(): Promise<{ success: boolean; message: string }> {
  try {
    updateSyncStatus({ status: 'syncing' });

    // Users
    const usersStr = localStorage.getItem('olympus_users');
    if (usersStr) {
      const users: User[] = JSON.parse(usersStr);
      for (const u of users) {
        await setDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, u.id), sanitizeForFirestore(u));
      }
    }

    // Attendance
    const attStr = localStorage.getItem('olympus_attendance');
    if (attStr) {
      const atts: AttendanceRecord[] = JSON.parse(attStr);
      for (const a of atts) {
        await setDoc(doc(db, FIRESTORE_COLLECTIONS.ATTENDANCE, a.id), sanitizeForFirestore(a), { merge: true });
      }
    }

    // Products
    const prodStr = localStorage.getItem('olympus_products');
    if (prodStr) {
      const prods: ProductItem[] = JSON.parse(prodStr);
      for (const p of prods) {
        await setDoc(doc(db, FIRESTORE_COLLECTIONS.PRODUCTS, p.id), sanitizeForFirestore(p), { merge: true });
      }
    }

    // Sales
    const salesStr = localStorage.getItem('olympus_sales');
    if (salesStr) {
      const sales: SaleTransaction[] = JSON.parse(salesStr);
      for (const s of sales) {
        await setDoc(doc(db, FIRESTORE_COLLECTIONS.SALES, s.id), sanitizeForFirestore(s), { merge: true });
      }
    }

    // Payments
    const payStr = localStorage.getItem('olympus_payments');
    if (payStr) {
      const payments: PaymentSubmission[] = JSON.parse(payStr);
      for (const p of payments) {
        await setDoc(doc(db, FIRESTORE_COLLECTIONS.PAYMENTS, p.id), sanitizeForFirestore(p), { merge: true });
      }
    }

    // Workouts
    const workStr = localStorage.getItem('olympus_workouts');
    if (workStr) {
      const workouts: WorkoutSessionPlan[] = JSON.parse(workStr);
      for (const w of workouts) {
        await setDoc(doc(db, FIRESTORE_COLLECTIONS.WORKOUTS, w.id), sanitizeForFirestore(w), { merge: true });
      }
    }

    // BMI
    const bmiStr = localStorage.getItem('olympus_bmi');
    if (bmiStr) {
      const bmis: BMIRecord[] = JSON.parse(bmiStr);
      for (const b of bmis) {
        await setDoc(doc(db, FIRESTORE_COLLECTIONS.BMI, b.id), sanitizeForFirestore(b), { merge: true });
      }
    }

    // Rewards
    const rewStr = localStorage.getItem('olympus_rewards');
    if (rewStr) {
      const rews: LoyaltyReward[] = JSON.parse(rewStr);
      for (const r of rews) {
        await setDoc(doc(db, FIRESTORE_COLLECTIONS.REWARDS, r.id), sanitizeForFirestore(r), { merge: true });
      }
    }

    // Settings
    const setStr = localStorage.getItem('olympus_settings');
    if (setStr) {
      const sets: GymSettings = JSON.parse(setStr);
      await setDoc(doc(db, FIRESTORE_COLLECTIONS.SETTINGS, 'primary_config'), sanitizeForFirestore(sets), { merge: true });
    }

    const time = new Date().toLocaleTimeString();
    updateSyncStatus({
      status: 'connected',
      lastSyncedAt: time,
      errorMessage: null,
    });

    return {
      success: true,
      message: `All gym records successfully uploaded to Firebase Firestore (Project: ${syncState.projectId})!`,
    };
  } catch (err: any) {
    console.error('[Firestore] Push all data failed:', err);
    updateSyncStatus({
      status: 'error',
      errorMessage: err?.message || 'Sync failed',
    });
    return {
      success: false,
      message: err?.message || 'Failed to sync with Firebase Firestore.',
    };
  }
}

const LEGACY_DUMMY_USER_IDS = new Set([
  'usr-alex',
  'usr-sarah',
  'usr-david',
  'usr-elena',
  'usr-jamal',
  'usr-admin-1',
  'usr-admin',
  'usr-coach-dante',
]);
const LEGACY_DUMMY_ATTENDANCE_IDS = new Set(['att-1', 'att-2', 'att-3', 'att-4', 'att-5', 'att-hist-1', 'att-hist-2', 'att-hist-3', 'att-hist-4', 'att-hist-5']);
const LEGACY_DUMMY_SALE_IDS = new Set(['sale-1', 'sale-2']);
const LEGACY_DUMMY_PAYMENT_IDS = new Set(['sub-1']);
const LEGACY_DUMMY_WORKOUT_IDS = new Set(['wko-1', 'wko-2', 'wko-3']);
const LEGACY_DUMMY_BMI_IDS = new Set(['bmi-1', 'bmi-2']);

async function purgeDummyDocsFromFirestore(): Promise<void> {
  try {
    const deletes: Promise<void>[] = [];
    LEGACY_DUMMY_USER_IDS.forEach((id) =>
      deletes.push(deleteDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, id)).catch(() => {}))
    );
    LEGACY_DUMMY_ATTENDANCE_IDS.forEach((id) =>
      deletes.push(deleteDoc(doc(db, FIRESTORE_COLLECTIONS.ATTENDANCE, id)).catch(() => {}))
    );
    LEGACY_DUMMY_SALE_IDS.forEach((id) =>
      deletes.push(deleteDoc(doc(db, FIRESTORE_COLLECTIONS.SALES, id)).catch(() => {}))
    );
    LEGACY_DUMMY_PAYMENT_IDS.forEach((id) =>
      deletes.push(deleteDoc(doc(db, FIRESTORE_COLLECTIONS.PAYMENTS, id)).catch(() => {}))
    );
    LEGACY_DUMMY_WORKOUT_IDS.forEach((id) =>
      deletes.push(deleteDoc(doc(db, FIRESTORE_COLLECTIONS.WORKOUTS, id)).catch(() => {}))
    );
    LEGACY_DUMMY_BMI_IDS.forEach((id) =>
      deletes.push(deleteDoc(doc(db, FIRESTORE_COLLECTIONS.BMI, id)).catch(() => {}))
    );
    await Promise.all(deletes);
  } catch (err) {
    console.warn('[Firestore] Dummy cleanup notice:', err);
  }
}

let syncInitialized = false;

// Initialize real-time synchronization between Firebase Firestore and Olympus App
export function initFirestoreRealtimeSync(): () => void {
  if (syncInitialized || typeof window === 'undefined') {
    return () => {};
  }
  syncInitialized = true;

  updateSyncStatus({ status: 'connecting' });
  void purgeDummyDocsFromFirestore();

  const unsubscribers: (() => void)[] = [];

  try {
    // 1. Settings listener
    const unsubSettings = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.SETTINGS),
      (snapshot) => {
        if (!snapshot.empty) {
          const docData = snapshot.docs[0].data() as GymSettings;
          if (docData && docData.gymName) {
            if (docData.address && docData.address.includes('Metro Manila')) {
              docData.address = 'Odiongan, Romblon, Philippines';
              void firestoreSaveSettings(docData);
            }
            localStorage.setItem('olympus_settings', JSON.stringify(docData));
            window.dispatchEvent(new CustomEvent('ironcore-data-changed'));
          }
        } else {
          const currentSettingsStr = localStorage.getItem('olympus_settings');
          if (currentSettingsStr) {
            firestoreSaveSettings(JSON.parse(currentSettingsStr));
          }
        }
        updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString(), errorMessage: null });
      },
      (err) => {
        console.warn('[Firestore] Settings sync notice:', err.message);
        updateSyncStatus({ status: 'offline', errorMessage: err.message });
      }
    );
    unsubscribers.push(unsubSettings);

    // 2. Users listener (excludes legacy dummy users)
    const unsubUsers = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.USERS),
      (snapshot) => {
        const users: User[] = [];
        snapshot.forEach((d) => {
          const u = d.data() as User;
          if (u && !LEGACY_DUMMY_USER_IDS.has(u.id)) {
            users.push(u);
          }
        });
        if (users.length > 0) {
          const localStr = localStorage.getItem('olympus_users');
          const localList: User[] = localStr ? JSON.parse(localStr) : [];
          if (!users.some((u) => u.id === 'usr-olympus-admin')) {
            const fallback = localList.find((u) => u.id === 'usr-olympus-admin');
            if (fallback) {
              users.unshift(fallback);
              firestoreSaveUser(fallback);
            }
          }
          localStorage.setItem('olympus_users', JSON.stringify(users));
          window.dispatchEvent(new CustomEvent('ironcore-data-changed'));
        } else {
          const localUsers = localStorage.getItem('olympus_users');
          if (localUsers) {
            const list: User[] = JSON.parse(localUsers).filter((u: User) => !LEGACY_DUMMY_USER_IDS.has(u.id));
            list.forEach((u) => firestoreSaveUser(u));
          }
        }
        updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
      },
      (err) => {
        console.warn('[Firestore] Users sync notice:', err.message);
      }
    );
    unsubscribers.push(unsubUsers);

    // 3. Attendance listener
    const unsubAttendance = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.ATTENDANCE),
      (snapshot) => {
        const list: AttendanceRecord[] = [];
        snapshot.forEach((d) => {
          const rec = d.data() as AttendanceRecord;
          if (rec && !LEGACY_DUMMY_ATTENDANCE_IDS.has(rec.id) && !LEGACY_DUMMY_USER_IDS.has(rec.memberId)) {
            list.push(rec);
          }
        });
        list.sort((a, b) => {
          if (a.date !== b.date) return b.date.localeCompare(a.date);
          return (b.id || '').localeCompare(a.id || '');
        });
        localStorage.setItem('olympus_attendance', JSON.stringify(list));
        window.dispatchEvent(new CustomEvent('ironcore-data-changed'));
        updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
      },
      (err) => {
        console.warn('[Firestore] Attendance sync notice:', err.message);
      }
    );
    unsubscribers.push(unsubAttendance);

    // 4. Products & Inventory listener
    const unsubProducts = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.PRODUCTS),
      (snapshot) => {
        if (!snapshot.empty) {
          const prods: ProductItem[] = [];
          snapshot.forEach((d) => prods.push(d.data() as ProductItem));
          localStorage.setItem('olympus_products', JSON.stringify(prods));
          window.dispatchEvent(new CustomEvent('ironcore-data-changed'));
        } else {
          const localProds = localStorage.getItem('olympus_products');
          if (localProds) {
            const list: ProductItem[] = JSON.parse(localProds);
            list.forEach((p) => firestoreSaveProduct(p));
          }
        }
        updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
      },
      (err) => {
        console.warn('[Firestore] Products sync notice:', err.message);
      }
    );
    unsubscribers.push(unsubProducts);

    // 5. Sales listener
    const unsubSales = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.SALES),
      (snapshot) => {
        const sales: SaleTransaction[] = [];
        snapshot.forEach((d) => {
          const s = d.data() as SaleTransaction;
          if (s && !LEGACY_DUMMY_SALE_IDS.has(s.id)) {
            sales.push(s);
          }
        });
        sales.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
        localStorage.setItem('olympus_sales', JSON.stringify(sales));
        window.dispatchEvent(new CustomEvent('ironcore-data-changed'));
        updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
      },
      (err) => {
        console.warn('[Firestore] Sales sync notice:', err.message);
      }
    );
    unsubscribers.push(unsubSales);

    // 6. Payments listener
    const unsubPayments = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.PAYMENTS),
      (snapshot) => {
        const payments: PaymentSubmission[] = [];
        snapshot.forEach((d) => {
          const p = d.data() as PaymentSubmission;
          if (p && !LEGACY_DUMMY_PAYMENT_IDS.has(p.id) && !LEGACY_DUMMY_USER_IDS.has(p.memberId)) {
            payments.push(p);
          }
        });
        localStorage.setItem('olympus_payments', JSON.stringify(payments));
        window.dispatchEvent(new CustomEvent('ironcore-data-changed'));
        updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
      },
      (err) => {
        console.warn('[Firestore] Payments sync notice:', err.message);
      }
    );
    unsubscribers.push(unsubPayments);

    // 7. Workouts listener
    const unsubWorkouts = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.WORKOUTS),
      (snapshot) => {
        const workouts: WorkoutSessionPlan[] = [];
        snapshot.forEach((d) => {
          const w = d.data() as WorkoutSessionPlan;
          if (w && !LEGACY_DUMMY_WORKOUT_IDS.has(w.id) && !LEGACY_DUMMY_USER_IDS.has(w.memberId)) {
            workouts.push(w);
          }
        });
        localStorage.setItem('olympus_workouts', JSON.stringify(workouts));
        window.dispatchEvent(new CustomEvent('ironcore-data-changed'));
        updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
      },
      (err) => {
        console.warn('[Firestore] Workouts sync notice:', err.message);
      }
    );
    unsubscribers.push(unsubWorkouts);

    // 8. BMI listener
    const unsubBMI = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.BMI),
      (snapshot) => {
        const bmis: BMIRecord[] = [];
        snapshot.forEach((d) => {
          const b = d.data() as BMIRecord;
          if (b && !LEGACY_DUMMY_BMI_IDS.has(b.id) && !LEGACY_DUMMY_USER_IDS.has(b.memberId)) {
            bmis.push(b);
          }
        });
        bmis.sort((a, b) => b.date.localeCompare(a.date));
        localStorage.setItem('olympus_bmi', JSON.stringify(bmis));
        window.dispatchEvent(new CustomEvent('ironcore-data-changed'));
        updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
      },
      (err) => {
        console.warn('[Firestore] BMI sync notice:', err.message);
      }
    );
    unsubscribers.push(unsubBMI);

    // 9. Rewards listener
    const unsubRewards = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.REWARDS),
      (snapshot) => {
        if (!snapshot.empty) {
          const rews: LoyaltyReward[] = [];
          snapshot.forEach((d) => rews.push(d.data() as LoyaltyReward));
          localStorage.setItem('olympus_rewards', JSON.stringify(rews));
          window.dispatchEvent(new CustomEvent('ironcore-data-changed'));
        } else {
          const localRew = localStorage.getItem('olympus_rewards');
          if (localRew) {
            const list: LoyaltyReward[] = JSON.parse(localRew);
            list.forEach((r) => firestoreSaveReward(r));
          }
        }
        updateSyncStatus({ status: 'connected', lastSyncedAt: new Date().toLocaleTimeString() });
      },
      (err) => {
        console.warn('[Firestore] Rewards sync notice:', err.message);
      }
    );
    unsubscribers.push(unsubRewards);

  } catch (err: any) {
    console.error('[Firestore] Initialization error:', err);
    updateSyncStatus({ status: 'error', errorMessage: err?.message || 'Firestore connection issue' });
  }

  return () => {
    unsubscribers.forEach((u) => u());
    syncInitialized = false;
  };
}
