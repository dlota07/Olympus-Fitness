import {
  User,
  AttendanceRecord,
  ProductItem,
  SaleTransaction,
  PaymentSubmission,
  GymSettings,
  MembershipType,
  PaymentStatus,
  WorkoutSessionPlan,
  BMIRecord,
  LoyaltyReward,
  AssignedWorkoutPlan,
} from '../types';
import {
  firestoreSaveUser,
  firestoreSaveAttendance,
  firestoreSaveProduct,
  firestoreDeleteProduct,
  firestoreSaveSale,
  firestoreSavePayment,
  firestoreSaveWorkout,
  firestoreDeleteWorkout,
  firestoreSaveBMIRecord,
  firestoreSaveReward,
  firestoreDeleteReward,
  firestoreSaveSettings,
} from './firestoreSync';

const STORAGE_KEYS = {
  CURRENT_USER: 'olympus_current_user',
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

// Helper for formatted current time and date
export function getTodayDateString(): string {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

export function getOffsetDateString(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function getCurrentTimeString(): string {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Initial Gym Settings in Philippine Peso (PHP ₱)
const DEFAULT_SETTINGS: GymSettings = {
  gymName: 'OLYMPUS FITNESS GYM',
  tagline: 'Temple of Strength & Peak Athletic Performance',
  phone: '+63 (02) 8820-1928 / +63 917 882 0192',
  address: 'Odiongan, Romblon, Philippines',
  currencySymbol: '₱',
  pointsPerDollar: 0.05, // 1 loyalty point per ₱20 spent
  pointsPerAttendance: 10, // 10 points per check-in visit
  paymentAccount: {
    accountName: 'Olympus Fitness Gym Philippines Corp.',
    accountNumber: '0092-8820-1928',
    bankOrWallet: 'BDO Unibank / BPI / GCash / Maya',
    instructions:
      'Send payments via BDO Bank Transfer (Acct: 0092-8820-1928) or GCash / Maya (Mobile: 0917-882-0192). Indicate your Member Name or ID as the reference.',
  },
};

// Initial Seed Products priced in Philippine Peso (PHP ₱)
const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-1',
    name: 'Pure Mountain Spring Water (500ml)',
    category: 'Hydration',
    description: 'Chilled natural mountain spring mineral water in eco bottle.',
    price: 25.0,
    costPrice: 10.0,
    stock: 60,
    minStockAlert: 15,
    unit: 'bottle',
    barcode: 'WATER-500',
    discountPercent: 0,
  },
  {
    id: 'prod-2',
    name: 'Alkaline Mineral Water (1000ml / 1L)',
    category: 'Hydration',
    description: 'pH 9.5 high-electrolyte jumbo hydration bottle for intense workouts.',
    price: 45.0,
    costPrice: 18.0,
    stock: 40,
    minStockAlert: 10,
    unit: 'bottle',
    barcode: 'WATER-1L',
    discountPercent: 0,
  },
  {
    id: 'prod-3',
    name: 'Ion-X Electrolyte Recovery Drink (500ml)',
    category: 'Hydration',
    description: 'Rapid rehydration with potassium, magnesium, and zero sugar.',
    price: 75.0,
    costPrice: 35.0,
    stock: 30,
    minStockAlert: 8,
    unit: 'bottle',
    barcode: 'IONX-DRINK',
    discountPercent: 10,
  },
  {
    id: 'prod-4',
    name: 'Pro-Whey Isolate Protein Shake (30g)',
    category: 'Nutrition',
    description: 'Chilled creamy chocolate peanut butter post-workout protein blend.',
    price: 150.0,
    costPrice: 70.0,
    stock: 24,
    minStockAlert: 6,
    unit: 'bottle',
    barcode: 'PRO-WHEY',
    discountPercent: 0,
  },
  {
    id: 'prod-5',
    name: 'Nitric Ignition Pre-Workout Can (250ml)',
    category: 'Nutrition',
    description: '200mg clean caffeine, beta-alanine, and citrulline malate.',
    price: 120.0,
    costPrice: 55.0,
    stock: 18,
    minStockAlert: 5,
    unit: 'can',
    barcode: 'PRE-IGNITE',
    discountPercent: 0,
  },
  {
    id: 'prod-6',
    name: 'Crispy Caramel Protein Bar (20g)',
    category: 'Nutrition',
    description: 'High-fiber low-carb satisfying fitness snack.',
    price: 95.0,
    costPrice: 40.0,
    stock: 35,
    minStockAlert: 10,
    unit: 'bar',
    barcode: 'BAR-CARAMEL',
    discountPercent: 0,
  },
  {
    id: 'prod-7',
    name: 'Olympus Gold Microfiber Gym Towel',
    category: 'Gear',
    description: 'Ultra absorbent antimicrobial quick-dry workout towel with gold trim.',
    price: 250.0,
    costPrice: 95.0,
    stock: 16,
    minStockAlert: 4,
    unit: 'piece',
    barcode: 'TOWEL-OLYMPUS',
    discountPercent: 15,
  },
  {
    id: 'prod-8',
    name: 'Liquid Grip Chalk (50ml)',
    category: 'Gear',
    description: 'Mess-free magnesium carbonate chalk for deadlifts and pull-ups.',
    price: 180.0,
    costPrice: 80.0,
    stock: 12,
    minStockAlert: 3,
    unit: 'bottle',
    barcode: 'CHALK-LIQ',
    discountPercent: 0,
  },
  {
    id: 'prod-9',
    name: 'Walk-In Day Pass',
    category: 'Pass',
    description: 'Full-day access to weight floor, cardio arena, and lockers.',
    price: 150.0,
    costPrice: 0.0,
    stock: 9999,
    minStockAlert: 0,
    unit: 'pass',
    barcode: 'PASS-DAY',
    discountPercent: 0,
  },
];

// Registered Gym Admin Account (No dummy customer or coach accounts)
const DEFAULT_USERS: User[] = [
  {
    id: 'usr-olympus-admin',
    fullName: 'Olympus Admin',
    email: 'admin@olympusfitness.com',
    phone: '+63 917 882 0192',
    role: 'admin',
    pin: '8820',
    membershipType: 'Annual VIP',
    membershipStatus: 'Paid',
    startDate: '2024-01-01',
    expiryDate: '2028-12-31',
    feeAmount: 0,
    balanceDue: 0,
    loyaltyPoints: 0,
    age: 32,
    gender: 'Other',
    joinDate: '2024-01-01',
    notes: 'Gym Management & Coach Assignment Administrator',
  },
];

export const LEGACY_DUMMY_IDS = {
  USERS: new Set([
    'usr-alex',
    'usr-sarah',
    'usr-david',
    'usr-elena',
    'usr-jamal',
    'usr-admin-1',
    'usr-admin',
    'usr-coach-dante',
  ]),
  ATTENDANCE: new Set(['att-1', 'att-2', 'att-3', 'att-4', 'att-5', 'att-hist-1', 'att-hist-2', 'att-hist-3', 'att-hist-4', 'att-hist-5']),
  SALES: new Set(['sale-1', 'sale-2']),
  PAYMENTS: new Set(['sub-1']),
  WORKOUTS: new Set(['wko-1', 'wko-2', 'wko-3']),
  BMI: new Set(['bmi-1', 'bmi-2']),
};

// Start clean with no dummy attendance records
function generateSeedAttendance(): AttendanceRecord[] {
  return [];
}

// Start clean with no dummy sales transactions
function generateSeedSales(): SaleTransaction[] {
  return [];
}

// Start clean with no dummy payment submissions
const DEFAULT_PAYMENT_SUBMISSIONS: PaymentSubmission[] = [];

// Start clean with no dummy workouts
const DEFAULT_WORKOUTS: WorkoutSessionPlan[] = [];

// Start clean with no dummy BMI records
const DEFAULT_BMI_RECORDS: BMIRecord[] = [];

// Initial Seed Loyalty Rewards in Philippine Peso (PHP ₱)
const DEFAULT_REWARDS: LoyaltyReward[] = [
  {
    id: 'rew-1',
    title: '₱200 Off Monthly Pass Renewal',
    code: 'OLYMPUS200',
    pointsCost: 200,
    discountType: 'fixed',
    discountValue: 200.0,
    description: 'Redeem 200 points for an instant ₱200 discount voucher on your next monthly pass renewal.',
    applicableTo: 'Dues',
    active: true,
  },
  {
    id: 'rew-2',
    title: 'Free Cold Mineral Water Bottle',
    code: 'FREEHYDRATE',
    pointsCost: 50,
    discountType: 'fixed',
    discountValue: 25.0,
    description: 'Exchange 50 points at the front desk for a chilled 500ml Spring Water.',
    applicableTo: 'Hydration',
    active: true,
  },
  {
    id: 'rew-3',
    title: '15% Off Olympus Pro-Shop Gear & Shakes',
    code: 'OLYMPUS15',
    pointsCost: 150,
    discountType: 'percentage',
    discountValue: 15,
    description: 'Get 15% off any protein shake, pre-workout, or microfiber towel purchase.',
    applicableTo: 'All',
    active: true,
  },
  {
    id: 'rew-4',
    title: '₱1,000 Off Annual VIP Membership',
    code: 'OLYMPUSVIP1K',
    pointsCost: 400,
    discountType: 'fixed',
    discountValue: 1000.0,
    description: 'Big reward for dedicated athletes renewing their Annual VIP membership pass.',
    applicableTo: 'Dues',
    active: true,
  },
];

// Dispatch custom event when store updates so any component reacts
function notifyStoreUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ironcore-data-changed'));
  }
}

export const GymStorage = {
  // Initialization
  init(): void {
    if (typeof window === 'undefined') return;

    const existingSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (
      !existingSettings ||
      existingSettings.includes('$') ||
      existingSettings.includes('paymentQr') ||
      !existingSettings.includes('₱') ||
      existingSettings.includes('Metro Manila')
    ) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }

    // Strip any previously cached dummy accounts (including Coach Dante Cruz) while keeping real registered records and Olympus Admin
    const existingUsersStr = localStorage.getItem(STORAGE_KEYS.USERS);
    let cleanedUsers: User[] = [];
    if (existingUsersStr) {
      try {
        const parsed: User[] = JSON.parse(existingUsersStr);
        cleanedUsers = parsed
          .filter((u) => !LEGACY_DUMMY_IDS.USERS.has(u.id))
          .map((u) => {
            const copy = { ...u };
            if (copy.assignedCoachId === 'usr-coach-dante') {
              delete copy.assignedCoachId;
              delete copy.assignedCoachName;
            }
            if (copy.preferredCoachId === 'usr-coach-dante') {
              delete copy.preferredCoachId;
              delete copy.preferredCoachName;
            }
            return copy;
          });
      } catch {
        cleanedUsers = [];
      }
    }
    // Ensure Olympus Admin account exists
    if (!cleanedUsers.some((u) => u.id === 'usr-olympus-admin')) {
      cleanedUsers.unshift(DEFAULT_USERS[0]);
    }
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(cleanedUsers));

    // If current logged-in user was a dummy account, sign them out
    const curUserStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (curUserStr) {
      try {
        const cur: User = JSON.parse(curUserStr);
        if (LEGACY_DUMMY_IDS.USERS.has(cur.id)) {
          localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
          sessionStorage.removeItem('olympus_active_session');
        }
      } catch {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      }
    }

    const existingProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (!existingProducts || existingProducts.includes('price":1') || existingProducts.includes('price": 1')) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    }

    const existingAttendanceStr = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    if (existingAttendanceStr) {
      try {
        const parsed: AttendanceRecord[] = JSON.parse(existingAttendanceStr);
        const cleaned = parsed.filter((a) => !LEGACY_DUMMY_IDS.ATTENDANCE.has(a.id) && !LEGACY_DUMMY_IDS.USERS.has(a.memberId));
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(cleaned));
      } catch {
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify([]));
      }
    } else {
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify([]));
    }

    const existingSalesStr = localStorage.getItem(STORAGE_KEYS.SALES);
    if (existingSalesStr) {
      try {
        const parsed: SaleTransaction[] = JSON.parse(existingSalesStr);
        const cleaned = parsed.filter((s) => !LEGACY_DUMMY_IDS.SALES.has(s.id));
        localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(cleaned));
      } catch {
        localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify([]));
      }
    } else {
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify([]));
    }

    const existingPaymentsStr = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
    if (existingPaymentsStr) {
      try {
        const parsed: PaymentSubmission[] = JSON.parse(existingPaymentsStr);
        const cleaned = parsed.filter((p) => !LEGACY_DUMMY_IDS.PAYMENTS.has(p.id) && !LEGACY_DUMMY_IDS.USERS.has(p.memberId));
        localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(cleaned));
      } catch {
        localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify([]));
      }
    } else {
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify([]));
    }

    const existingWorkoutsStr = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
    if (existingWorkoutsStr) {
      try {
        const parsed: WorkoutSessionPlan[] = JSON.parse(existingWorkoutsStr);
        const cleaned = parsed.filter((w) => !LEGACY_DUMMY_IDS.WORKOUTS.has(w.id) && !LEGACY_DUMMY_IDS.USERS.has(w.memberId));
        localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(cleaned));
      } catch {
        localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify([]));
      }
    } else {
      localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify([]));
    }

    const existingBMIStr = localStorage.getItem(STORAGE_KEYS.BMI);
    if (existingBMIStr) {
      try {
        const parsed: BMIRecord[] = JSON.parse(existingBMIStr);
        const cleaned = parsed.filter((b) => !LEGACY_DUMMY_IDS.BMI.has(b.id) && !LEGACY_DUMMY_IDS.USERS.has(b.memberId));
        localStorage.setItem(STORAGE_KEYS.BMI, JSON.stringify(cleaned));
      } catch {
        localStorage.setItem(STORAGE_KEYS.BMI, JSON.stringify([]));
      }
    } else {
      localStorage.setItem(STORAGE_KEYS.BMI, JSON.stringify([]));
    }

    const existingRewards = localStorage.getItem(STORAGE_KEYS.REWARDS);
    if (!existingRewards || existingRewards.includes('$') || (existingRewards.includes('FREEHYDRATE') && existingRewards.includes('1.0'))) {
      localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(DEFAULT_REWARDS));
    }
  },

  // Reset to Factory Demo Data
  resetToDefault(): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(generateSeedAttendance()));
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(generateSeedSales()));
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(DEFAULT_PAYMENT_SUBMISSIONS));
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(DEFAULT_WORKOUTS));
    localStorage.setItem(STORAGE_KEYS.BMI, JSON.stringify(DEFAULT_BMI_RECORDS));
    localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(DEFAULT_REWARDS));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(DEFAULT_USERS[0]));
    notifyStoreUpdate();
  },

  // Current Auth User
  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    const str = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return str ? JSON.parse(str) : null;
  },

  setCurrentUser(user: User | null): void {
    if (typeof window === 'undefined') return;
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
    notifyStoreUpdate();
  },

  // Users / Members CRUD
  getUsers(): User[] {
    if (typeof window === 'undefined') return [];
    const str = localStorage.getItem(STORAGE_KEYS.USERS);
    return str ? JSON.parse(str) : DEFAULT_USERS;
  },

  getUserById(id: string): User | undefined {
    return this.getUsers().find((u) => u.id === id);
  },

  registerUser(user: Omit<User, 'id' | 'joinDate' | 'startDate' | 'expiryDate' | 'loyaltyPoints'>): User {
    const users = this.getUsers();
    const today = getTodayDateString();
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + 1);

    const newUser: User = {
      ...user,
      id: `usr-${Date.now().toString(36)}`,
      loyaltyPoints: 50, // Welcome signup bonus points!
      joinDate: today,
      startDate: today,
      expiryDate: expiry.toISOString().split('T')[0],
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    firestoreSaveUser(newUser);
    notifyStoreUpdate();
    return newUser;
  },

  updateUser(id: string, updates: Partial<User>): User | null {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) return null;

    users[index] = { ...users[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    firestoreSaveUser(users[index]);

    const current = this.getCurrentUser();
    if (current && current.id === id) {
      this.setCurrentUser(users[index]);
    } else {
      notifyStoreUpdate();
    }
    return users[index];
  },

  // Coaches & Assigned Customers
  getCoaches(): User[] {
    return this.getUsers().filter((u) => u.role === 'coach');
  },

  getCustomersForCoach(coachId: string): User[] {
    return this.getUsers().filter((u) => u.role === 'member' && u.assignedCoachId === coachId);
  },

  assignWorkoutPlanToCustomer(customerId: string, plan: AssignedWorkoutPlan): User | null {
    return this.updateUser(customerId, {
      assignedWorkoutPlan: plan,
      assignedCoachId: plan.assignedByCoachId,
      assignedCoachName: plan.assignedByCoachName,
    });
  },

  assignCoachToCustomer(customerId: string, coachId?: string, coachName?: string): User | null {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === customerId);
    if (index === -1) return null;

    const updated: User = { ...users[index] };
    if (coachId && coachName) {
      updated.assignedCoachId = coachId;
      updated.assignedCoachName = coachName;
    } else {
      delete updated.assignedCoachId;
      delete updated.assignedCoachName;
    }

    users[index] = updated;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    firestoreSaveUser(updated);

    const current = this.getCurrentUser();
    if (current && current.id === customerId) {
      this.setCurrentUser(updated);
    } else {
      notifyStoreUpdate();
    }
    return updated;
  },

  // Attendance Operations & Previous Days History
  getAttendance(): AttendanceRecord[] {
    if (typeof window === 'undefined') return [];
    const str = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    return str ? JSON.parse(str) : [];
  },

  getAttendanceByDate(date: string): AttendanceRecord[] {
    return this.getAttendance().filter((a) => a.date === date);
  },

  getAllAttendanceDates(): string[] {
    const records = this.getAttendance();
    const dateSet = new Set<string>();
    records.forEach((r) => dateSet.add(r.date));
    return Array.from(dateSet).sort((a, b) => b.localeCompare(a));
  },

  checkInMember(
    member: {
      id: string;
      fullName: string;
      email?: string;
      membershipType: MembershipType;
      paymentStatus: PaymentStatus;
    },
    notes?: string
  ): AttendanceRecord {
    const list = this.getAttendance();
    const today = getTodayDateString();

    const newRecord: AttendanceRecord = {
      id: `att-${Date.now().toString(36)}`,
      memberId: member.id,
      memberName: member.fullName,
      memberEmail: member.email,
      membershipType: member.membershipType,
      paymentStatus: member.paymentStatus,
      checkInTime: getCurrentTimeString(),
      checkOutTime: null,
      date: today,
      status: 'Inside',
      notes: notes || 'Front desk check-in logged',
    };

    list.unshift(newRecord);
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(list));
    firestoreSaveAttendance(newRecord);

    // Award 10 loyalty points for gym visit
    const settings = this.getSettings();
    const pointsAward = settings.pointsPerAttendance || 10;
    const user = this.getUserById(member.id);
    if (user) {
      this.updateUser(user.id, {
        loyaltyPoints: (user.loyaltyPoints || 0) + pointsAward,
      });
    }

    notifyStoreUpdate();
    return newRecord;
  },

  checkOutMember(recordId: string): AttendanceRecord | null {
    const list = this.getAttendance();
    const record = list.find((r) => r.id === recordId);
    if (!record) return null;

    record.status = 'Completed';
    record.checkOutTime = getCurrentTimeString();

    // Calculate approximate duration in minutes
    record.durationMinutes = Math.floor(Math.random() * 45) + 45; // 45-90 mins session

    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(list));
    firestoreSaveAttendance(record);
    notifyStoreUpdate();
    return record;
  },

  updateAttendancePaymentStatus(recordId: string, newStatus: PaymentStatus): void {
    const list = this.getAttendance();
    const record = list.find((r) => r.id === recordId);
    if (!record) return;

    record.paymentStatus = newStatus;
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(list));
    firestoreSaveAttendance(record);

    if (record.memberId) {
      const user = this.getUserById(record.memberId);
      if (user) {
        this.updateUser(user.id, {
          membershipStatus: newStatus,
          balanceDue: newStatus === 'Paid' ? 0 : 1,
        });
      }
    }
    notifyStoreUpdate();
  },

  // Products & Inventory Management
  getProducts(): ProductItem[] {
    if (typeof window === 'undefined') return [];
    const str = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return str ? JSON.parse(str) : DEFAULT_PRODUCTS;
  },

  getProductById(id: string): ProductItem | undefined {
    return this.getProducts().find((p) => p.id === id);
  },

  updateProductPrice(id: string, newPrice: number): ProductItem | null {
    const products = this.getProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    products[index].price = Math.max(0, newPrice);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    firestoreSaveProduct(products[index]);
    notifyStoreUpdate();
    return products[index];
  },

  updateProductPriceAndDiscount(id: string, newPrice: number, discountPercent: number): ProductItem | null {
    const products = this.getProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    products[index].price = Math.max(0, newPrice);
    products[index].discountPercent = Math.max(0, Math.min(100, discountPercent));
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    firestoreSaveProduct(products[index]);
    notifyStoreUpdate();
    return products[index];
  },

  updateProductStock(id: string, deltaQty: number): ProductItem | null {
    const products = this.getProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    products[index].stock = Math.max(0, products[index].stock + deltaQty);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    firestoreSaveProduct(products[index]);
    notifyStoreUpdate();
    return products[index];
  },

  updateProductDiscount(id: string, discountPercent: number): ProductItem | null {
    const products = this.getProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    products[index].discountPercent = Math.max(0, Math.min(100, discountPercent));
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    firestoreSaveProduct(products[index]);
    notifyStoreUpdate();
    return products[index];
  },

  saveProduct(product: Omit<ProductItem, 'id'> & { id?: string }): ProductItem {
    const products = this.getProducts();
    if (product.id) {
      const idx = products.findIndex((p) => p.id === product.id);
      if (idx !== -1) {
        products[idx] = product as ProductItem;
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
        firestoreSaveProduct(products[idx]);
        notifyStoreUpdate();
        return products[idx];
      }
    }
    const newProduct: ProductItem = {
      ...product,
      id: `prod-${Date.now().toString(36)}`,
      discountPercent: product.discountPercent || 0,
    };
    products.push(newProduct);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    firestoreSaveProduct(newProduct);
    notifyStoreUpdate();
    return newProduct;
  },

  deleteProduct(id: string): void {
    let products = this.getProducts();
    products = products.filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    firestoreDeleteProduct(id);
    notifyStoreUpdate();
  },

  // Sales Transactions & POS calculation
  getSales(): SaleTransaction[] {
    if (typeof window === 'undefined') return [];
    const str = localStorage.getItem(STORAGE_KEYS.SALES);
    return str ? JSON.parse(str) : [];
  },

  recordSale(sale: {
    customerId?: string;
    customerName: string;
    items: { productId: string; name: string; quantity: number; unitPrice: number; total: number }[];
    subtotal: number;
    discount?: number;
    discountCode?: string;
    total: number;
    paymentMethod: 'Cash' | 'GCash / Maya Transfer' | 'Bank Transfer' | 'Card';
    pointsUsed?: number;
    staffName?: string;
    notes?: string;
  }): SaleTransaction {
    const sales = this.getSales();
    const products = this.getProducts();
    const today = getTodayDateString();
    const settings = this.getSettings();

    // Deduct stock for physical items
    sale.items.forEach((item) => {
      const prodIndex = products.findIndex((p) => p.id === item.productId);
      if (prodIndex !== -1 && products[prodIndex].category !== 'Pass') {
        products[prodIndex].stock = Math.max(0, products[prodIndex].stock - item.quantity);
      }
    });
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));

    // Calculate points earned (1 point per ₱20 spent)
    const pointsEarned = Math.floor(sale.total * (settings.pointsPerDollar || 0.05));

    const receiptNum = `REC-${new Date().getFullYear()}-${1000 + sales.length + 1}`;
    const newSale: SaleTransaction = {
      id: `sale-${Date.now().toString(36)}`,
      receiptNumber: receiptNum,
      timestamp: new Date().toISOString(),
      date: today,
      customerId: sale.customerId,
      customerName: sale.customerName,
      items: sale.items,
      subtotal: sale.subtotal,
      discount: sale.discount || 0,
      discountCode: sale.discountCode,
      tax: 0,
      total: sale.total,
      pointsEarned,
      pointsUsed: sale.pointsUsed || 0,
      paymentMethod: sale.paymentMethod,
      staffName: sale.staffName || 'Admin Desk',
      notes: sale.notes,
    };

    sales.unshift(newSale);
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
    firestoreSaveSale(newSale);

    // Update customer's loyalty points balance if member
    if (sale.customerId) {
      const customer = this.getUserById(sale.customerId);
      if (customer) {
        const netPoints = (customer.loyaltyPoints || 0) + pointsEarned - (sale.pointsUsed || 0);
        this.updateUser(customer.id, { loyaltyPoints: Math.max(0, netPoints) });
      }
    }

    notifyStoreUpdate();
    return newSale;
  },

  // Payment Submissions & Dues
  getPaymentSubmissions(): PaymentSubmission[] {
    if (typeof window === 'undefined') return [];
    const str = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
    return str ? JSON.parse(str) : [];
  },

  submitPaymentProof(submission: Omit<PaymentSubmission, 'id' | 'date' | 'status'>): PaymentSubmission {
    const list = this.getPaymentSubmissions();
    const newSub: PaymentSubmission = {
      ...submission,
      id: `sub-${Date.now().toString(36)}`,
      date: getTodayDateString(),
      status: 'Pending',
    };
    list.unshift(newSub);
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(list));
    firestoreSavePayment(newSub);
    notifyStoreUpdate();
    return newSub;
  },

  resolvePaymentSubmission(id: string, action: 'Approved' | 'Rejected'): void {
    const list = this.getPaymentSubmissions();
    const sub = list.find((s) => s.id === id);
    if (!sub) return;

    sub.status = action;
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(list));
    firestoreSavePayment(sub);

    if (action === 'Approved') {
      const member = this.getUserById(sub.memberId);
      if (member) {
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        this.updateUser(sub.memberId, {
          membershipStatus: 'Paid',
          balanceDue: 0,
          expiryDate: nextMonth.toISOString().split('T')[0],
          loyaltyPoints: (member.loyaltyPoints || 0) + 50, // Bonus points on dues renewal
        });

        this.recordSale({
          customerId: member.id,
          customerName: member.fullName,
          items: [
            {
              productId: 'membership-fee',
              name: `Membership Renewal: ${sub.planType}`,
              quantity: 1,
              unitPrice: sub.amount,
              total: sub.amount,
            },
          ],
          subtotal: sub.amount,
          discount: 0,
          total: sub.amount,
          paymentMethod: sub.paymentMethod,
          staffName: 'Admin Approval Desk',
          notes: `Verified Bank/GCash Transfer Ref: ${sub.referenceNumber}`,
        });
      }
    } else {
      notifyStoreUpdate();
    }
  },

  recordMemberPayment(
    memberId: string,
    amount: number,
    method: 'Cash' | 'GCash / Maya Transfer' | 'Bank Transfer' | 'Card',
    durationMonths: number = 1,
    discountAmount: number = 0
  ): void {
    const member = this.getUserById(memberId);
    if (!member) return;

    const currentExp = new Date(member.expiryDate);
    const baseDate = currentExp > new Date() ? currentExp : new Date();
    baseDate.setMonth(baseDate.getMonth() + durationMonths);

    const finalAmount = Math.max(0, amount - discountAmount);

    this.updateUser(memberId, {
      membershipStatus: 'Paid',
      balanceDue: 0,
      expiryDate: baseDate.toISOString().split('T')[0],
      loyaltyPoints: (member.loyaltyPoints || 0) + Math.floor(finalAmount * 0.05),
    });

    this.recordSale({
      customerId: member.id,
      customerName: member.fullName,
      items: [
        {
          productId: 'membership-dues',
          name: `${member.membershipType} (${durationMonths} Mo Renewal)`,
          quantity: 1,
          unitPrice: amount,
          total: amount,
        },
      ],
      subtotal: amount,
      discount: discountAmount,
      total: finalAmount,
      paymentMethod: method,
      staffName: 'Admin Front Desk',
      notes: `Membership renewal paid via ${method} (Discount: ₱${discountAmount})`,
    });
  },

  // Workout Planner & Sets Tracker
  getWorkouts(memberId?: string): WorkoutSessionPlan[] {
    if (typeof window === 'undefined') return [];
    const str = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
    const list: WorkoutSessionPlan[] = str ? JSON.parse(str) : DEFAULT_WORKOUTS;
    if (memberId) {
      return list.filter((w) => w.memberId === memberId);
    }
    return list;
  },

  saveWorkout(workout: WorkoutSessionPlan): WorkoutSessionPlan {
    const list = this.getWorkouts();
    const idx = list.findIndex((w) => w.id === workout.id);
    if (idx !== -1) {
      list[idx] = workout;
    } else {
      list.unshift(workout);
    }
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(list));
    firestoreSaveWorkout(workout);
    notifyStoreUpdate();
    return workout;
  },

  deleteWorkout(id: string): void {
    let list = this.getWorkouts();
    list = list.filter((w) => w.id !== id);
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(list));
    firestoreDeleteWorkout(id);
    notifyStoreUpdate();
  },

  toggleSetDone(workoutId: string, exerciseId: string, setNumber: number): void {
    const list = this.getWorkouts();
    const workout = list.find((w) => w.id === workoutId);
    if (!workout) return;

    const ex = workout.exercises.find((e) => e.id === exerciseId);
    if (!ex) return;

    const targetSet = ex.sets.find((s) => s.setNumber === setNumber);
    if (targetSet) {
      targetSet.done = !targetSet.done;
      localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(list));
      firestoreSaveWorkout(workout);
      notifyStoreUpdate();
    }
  },

  // BMI Review & Age-based Health Calculator
  getBMIRecords(memberId?: string): BMIRecord[] {
    if (typeof window === 'undefined') return [];
    const str = localStorage.getItem(STORAGE_KEYS.BMI);
    const list: BMIRecord[] = str ? JSON.parse(str) : DEFAULT_BMI_RECORDS;
    if (memberId) {
      return list.filter((b) => b.memberId === memberId).sort((a, b) => b.date.localeCompare(a.date));
    }
    return list.sort((a, b) => b.date.localeCompare(a.date));
  },

  saveBMIRecord(record: Omit<BMIRecord, 'id'>): BMIRecord {
    const list = this.getBMIRecords();
    const newRecord: BMIRecord = {
      ...record,
      id: `bmi-${Date.now().toString(36)}`,
    };
    list.unshift(newRecord);
    localStorage.setItem(STORAGE_KEYS.BMI, JSON.stringify(list));
    firestoreSaveBMIRecord(newRecord);

    // Update user profile height & weight if matches
    if (record.memberId) {
      this.updateUser(record.memberId, {
        heightCm: record.heightCm,
        weightKg: record.weightKg,
        age: record.age,
        gender: record.gender,
      });
    }

    notifyStoreUpdate();
    return newRecord;
  },

  // Loyalty Rewards & Discount Vouchers
  getRewards(): LoyaltyReward[] {
    if (typeof window === 'undefined') return [];
    const str = localStorage.getItem(STORAGE_KEYS.REWARDS);
    return str ? JSON.parse(str) : DEFAULT_REWARDS;
  },

  saveReward(reward: Omit<LoyaltyReward, 'id'> & { id?: string }): LoyaltyReward {
    const rewards = this.getRewards();
    if (reward.id) {
      const idx = rewards.findIndex((r) => r.id === reward.id);
      if (idx !== -1) {
        rewards[idx] = reward as LoyaltyReward;
        localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(rewards));
        firestoreSaveReward(rewards[idx]);
        notifyStoreUpdate();
        return rewards[idx];
      }
    }
    const newRew: LoyaltyReward = {
      ...reward,
      id: `rew-${Date.now().toString(36)}`,
    };
    rewards.push(newRew);
    localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(rewards));
    firestoreSaveReward(newRew);
    notifyStoreUpdate();
    return newRew;
  },

  deleteReward(id: string): void {
    let rewards = this.getRewards();
    rewards = rewards.filter((r) => r.id !== id);
    localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(rewards));
    firestoreDeleteReward(id);
    notifyStoreUpdate();
  },

  redeemReward(memberId: string, rewardId: string): { success: boolean; message: string; discountCode?: string } {
    const user = this.getUserById(memberId);
    const reward = this.getRewards().find((r) => r.id === rewardId);
    if (!user || !reward) {
      return { success: false, message: 'Invalid member or reward selection.' };
    }

    if ((user.loyaltyPoints || 0) < reward.pointsCost) {
      return {
        success: false,
        message: `Insufficient points. You need ${reward.pointsCost} points, but have ${user.loyaltyPoints || 0}.`,
      };
    }

    // Deduct points
    this.updateUser(memberId, {
      loyaltyPoints: (user.loyaltyPoints || 0) - reward.pointsCost,
    });

    return {
      success: true,
      message: `Successfully redeemed! Your discount voucher code is ${reward.code}. Present it at checkout.`,
      discountCode: reward.code,
    };
  },

  adjustUserPoints(memberId: string, pointsDelta: number, reason: string): User | null {
    const user = this.getUserById(memberId);
    if (!user) return null;

    const newPoints = Math.max(0, (user.loyaltyPoints || 0) + pointsDelta);
    return this.updateUser(memberId, {
      loyaltyPoints: newPoints,
      notes: user.notes ? `${user.notes} | Points adjusted (${pointsDelta > 0 ? '+' : ''}${pointsDelta}): ${reason}` : reason,
    });
  },

  // Settings
  getSettings(): GymSettings {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    const str = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return str ? JSON.parse(str) : DEFAULT_SETTINGS;
  },

  updateSettings(settings: Partial<GymSettings>): GymSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    firestoreSaveSettings(updated);
    notifyStoreUpdate();
    return updated;
  },
};
