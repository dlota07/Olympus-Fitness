export type UserRole = 'admin' | 'coach' | 'member';

export type MembershipType = 'Monthly Pass' | 'Annual VIP' | 'Student Pass' | 'Day Pass' | 'Regular Member' | 'Walk-in Guest';

export type PaymentStatus = 'Paid' | 'Pending' | 'Overdue' | 'Expiring Soon';

export interface AssignedWorkoutPlan {
  id: string;
  title: string;
  focusArea: 'Strength' | 'Hypertrophy' | 'Cardio' | 'Endurance' | 'Recovery';
  frequency: string;
  assignedDate: string;
  assignedByCoachId: string;
  assignedByCoachName: string;
  coachNotes?: string;
  exercises: {
    id: string;
    name: string;
    targetSets: number;
    targetReps: number;
    targetWeightKg: number;
    notes?: string;
  }[];
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  membershipType: MembershipType;
  membershipStatus: PaymentStatus;
  startDate: string;
  expiryDate: string;
  feeAmount: number;
  balanceDue: number;
  loyaltyPoints: number;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  heightCm?: number;
  weightKg?: number;
  address?: string;
  emergencyContact?: string;
  pin?: string;
  joinDate: string;
  avatarSeed?: string;
  notes?: string;
  assignedCoachId?: string;
  assignedCoachName?: string;
  wantsCoach?: boolean;
  preferredCoachId?: string;
  preferredCoachName?: string;
  coachingGoal?: string;
  specialization?: string;
  assignedWorkoutPlan?: AssignedWorkoutPlan;
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  memberEmail?: string;
  membershipType: MembershipType;
  paymentStatus: PaymentStatus;
  checkInTime: string; // HH:MM AM/PM
  checkOutTime?: string | null;
  date: string; // YYYY-MM-DD
  status: 'Inside' | 'Completed';
  durationMinutes?: number;
  notes?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: 'Hydration' | 'Nutrition' | 'Gear' | 'Pass';
  description: string;
  price: number;
  costPrice: number;
  stock: number;
  minStockAlert: number;
  unit: string;
  barcode?: string;
  discountPercent?: number; // e.g. 10% discount promo
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  unit: string;
}

export interface SaleTransaction {
  id: string;
  receiptNumber: string;
  timestamp: string; // ISO string
  date: string; // YYYY-MM-DD
  customerId?: string;
  customerName: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
  subtotal: number;
  discount: number;
  discountCode?: string;
  tax: number;
  total: number;
  pointsEarned: number;
  pointsUsed: number;
  paymentMethod: 'Cash' | 'GCash / Maya Transfer' | 'Bank Transfer' | 'Card';
  staffName?: string;
  notes?: string;
}

export interface PaymentSubmission {
  id: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  amount: number;
  planType: MembershipType;
  paymentMethod: 'GCash / Maya Transfer' | 'Bank Transfer' | 'Cash';
  referenceNumber: string;
  date: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  proofNote?: string;
}

export interface GymSettings {
  gymName: string;
  tagline: string;
  phone: string;
  address: string;
  currencySymbol: string;
  pointsPerDollar: number; // e.g. 1 point per ₱50 spent
  pointsPerAttendance: number; // e.g. 10 points per visit
  paymentAccount: {
    accountName: string;
    accountNumber: string;
    bankOrWallet: string;
    instructions: string;
  };
}

// Workout Planner & Sets Tracker
export interface ExerciseSetLog {
  setNumber: number;
  targetReps: number;
  weightKg: number;
  actualReps: number;
  done: boolean;
}

export interface ExerciseItem {
  id: string;
  name: string;
  targetSets: number;
  targetReps: number;
  targetWeightKg: number;
  sets: ExerciseSetLog[];
  notes?: string;
}

export interface WorkoutSessionPlan {
  id: string;
  memberId: string;
  date: string; // YYYY-MM-DD
  title: string;
  focusArea: 'Strength' | 'Hypertrophy' | 'Cardio' | 'Endurance' | 'Recovery';
  completed: boolean;
  exercises: ExerciseItem[];
  notes?: string;
}

// Age-based BMI Record
export interface BMIRecord {
  id: string;
  memberId: string;
  date: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  heightCm: number;
  weightKg: number;
  bmiValue: number;
  category: 'Underweight' | 'Normal' | 'Overweight' | 'Obesity Class I' | 'Obesity Class II+';
  idealWeightRange: string;
  bmrKcal: number;
  dailyCaloriesRecommendation: number;
  notes?: string;
}

// Loyalty Reward Voucher
export interface LoyaltyReward {
  id: string;
  title: string;
  code: string;
  pointsCost: number;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  description: string;
  applicableTo: 'All' | 'Dues' | 'Hydration';
  active: boolean;
}
