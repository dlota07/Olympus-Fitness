import { useState, useEffect } from 'react';
import { GymStorage } from './services/storage';
import { User, AttendanceRecord, SaleTransaction, GymSettings, UserRole } from './types';
import { SidebarNav } from './components/layout/SidebarNav';
import { GymDirectPaymentModal } from './components/common/GymDirectPaymentModal';
import { ReceiptModal } from './components/common/ReceiptModal';
import { AuthModal } from './components/auth/AuthModal';
import { PWAInstallModal } from './components/common/PWAInstallModal';

// Admin Views
import { AttendanceMonitor } from './components/admin/AttendanceMonitor';
import { AdminCoachAssignmentView } from './components/admin/AdminCoachAssignmentView';

// Coach Page View
import { CoachPortalView } from './components/coach/CoachPortalView';

// Customer / Member Views
import { MemberPassView } from './components/member/MemberPassView';
import { MemberWorkoutPlanner } from './components/member/MemberWorkoutPlanner';
import { MemberBMIReview } from './components/member/MemberBMIReview';
import { MemberAttendanceHistory } from './components/member/MemberAttendanceHistory';

import { UserCheck, LogIn, UserPlus, Download, Dumbbell, Clock } from 'lucide-react';
import { initFirestoreRealtimeSync } from './services/firestoreSync';
import { LoginPage } from './components/auth/LoginPage';
import { SplashScreen } from './components/common/SplashScreen';
import gymAppBackdrop from './assets/images/gym_app_backdrop_1797070710065.jpg';

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);

  useEffect(() => {
    GymStorage.init();
    const cleanupSync = initFirestoreRealtimeSync();
    return () => {
      cleanupSync();
    };
  }, []);

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    if (typeof window !== 'undefined') {
      const hasActiveSession = sessionStorage.getItem('olympus_active_session');
      if (hasActiveSession) {
        return GymStorage.getCurrentUser();
      }
      return null;
    }
    return null;
  });

  const [adminTab, setAdminTab] = useState<string>('attendance');
  const [coachTab, setCoachTab] = useState<string>('coach-clients');
  const [memberTab, setMemberTab] = useState<string>('member-pass');

  // State slices
  const [users, setUsers] = useState<User[]>(() => GymStorage.getUsers());
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>(() => GymStorage.getAttendance());
  const [settings, setSettings] = useState<GymSettings>(() => GymStorage.getSettings());

  // Modals state
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [customPayAmount, setCustomPayAmount] = useState<number | undefined>(undefined);
  const [customPayItem, setCustomPayItem] = useState<string | undefined>(undefined);
  const [receiptSale, setReceiptSale] = useState<SaleTransaction | null>(null);

  // Synchronize state from storage (keeps logged-in customer/coach updated when Admin assigns a coach)
  const refreshData = () => {
    const latestUsers = GymStorage.getUsers();
    const storedCurrent = GymStorage.getCurrentUser();
    if (storedCurrent) {
      const syncedCurrent = latestUsers.find((u) => u.id === storedCurrent.id) || storedCurrent;
      setCurrentUser(syncedCurrent);
      if (JSON.stringify(syncedCurrent) !== JSON.stringify(storedCurrent)) {
        localStorage.setItem('olympus_current_user', JSON.stringify(syncedCurrent));
      }
    } else {
      setCurrentUser(null);
    }
    setUsers(latestUsers);
    setAttendanceList(GymStorage.getAttendance());
    setSettings(GymStorage.getSettings());
  };

  useEffect(() => {
    const handleStorageUpdate = () => {
      refreshData();
    };

    window.addEventListener('ironcore-data-changed', handleStorageUpdate);
    return () => {
      window.removeEventListener('ironcore-data-changed', handleStorageUpdate);
    };
  }, []);

  const handleLoginSuccess = (user: User) => {
    GymStorage.setCurrentUser(user);
    setCurrentUser(user);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('olympus_active_session', 'true');
    }
    if (user.role === 'admin') {
      setAdminTab('attendance');
    } else if (user.role === 'coach') {
      setCoachTab('coach-clients');
    } else {
      setMemberTab('member-pass');
    }
    refreshData();
  };

  const handleLogout = () => {
    GymStorage.setCurrentUser(null);
    setCurrentUser(null);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('olympus_active_session');
    }
  };

  const handleCheckOutAttendance = (recordId: string) => {
    GymStorage.checkOutMember(recordId);
    refreshData();
  };

  const handleRequestCoachLater = () => {
    if (!currentUser || currentUser.role !== 'member') return;
    GymStorage.updateUser(currentUser.id, { wantsCoach: true });
    refreshData();
  };

  // Splash screen then unified login screen
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} durationMs={1800} />;
  }

  // Unified Sign In / New Member Sign Up for Admin, Coaches, and Customers
  if (!currentUser) {
    return (
      <div className="min-h-[100dvh] bg-slate-950">
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          onOpenInstall={() => setIsInstallModalOpen(true)}
        />
        <PWAInstallModal
          isOpen={isInstallModalOpen}
          onClose={() => setIsInstallModalOpen(false)}
        />
      </div>
    );
  }

  const currentRole: UserRole = currentUser.role;
  const currentTab =
    currentRole === 'admin'
      ? adminTab
      : currentRole === 'coach'
        ? coachTab
        : memberTab;

  const handleTabChange = (tab: string) => {
    if (currentRole === 'admin') {
      setAdminTab(tab);
    } else if (currentRole === 'coach') {
      setCoachTab(tab);
    } else {
      setMemberTab(tab);
    }
  };

  const pendingCoachRequestsCount = users.filter(
    (u) => u.role === 'member' && u.wantsCoach && !u.assignedCoachId
  ).length;

  return (
    <div className="min-h-[100dvh] bg-white text-slate-900 flex flex-col lg:flex-row font-sans selection:bg-black selection:text-amber-400 max-w-full overflow-x-hidden relative">
      {/* Subtle Gym Workout Silhouette Background across App */}
      <div className="fixed inset-0 lg:left-72 z-0 pointer-events-none">
        <img
          src={gymAppBackdrop}
          alt="Gym workout silhouette backdrop"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-bottom opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/85 via-white/70 to-white/45" />
      </div>

      {/* Responsive Navigation: Top header + Bottom tab bar on mobile/tablet, Left sidebar on desktop */}
      <SidebarNav
        currentRole={currentRole}
        currentUser={currentUser}
        activeTab={currentTab}
        onTabChange={handleTabChange}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenInstall={() => setIsInstallModalOpen(true)}
        onLogout={handleLogout}
        settings={settings}
        pendingCoachRequestsCount={pendingCoachRequestsCount}
      />

      {/* Main Content Viewport */}
      <div className="flex-1 lg:ml-72 flex flex-col min-w-0 bg-transparent relative z-10">
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 md:px-6 lg:px-8 py-4 sm:py-5 md:py-6 pb-24 lg:pb-8">
          {currentRole === 'admin' ? (
            /* ================= ADMIN CONSOLE ================= */
            <div className="space-y-4 sm:space-y-6 animate-in fade-in">
              {adminTab === 'coach-assign' && (
                <AdminCoachAssignmentView
                  users={users}
                  onRefresh={refreshData}
                />
              )}

              {adminTab === 'attendance' && (
                <AttendanceMonitor
                  attendanceList={attendanceList}
                  users={users}
                  onCheckOut={handleCheckOutAttendance}
                  onRefresh={refreshData}
                />
              )}
            </div>
          ) : currentRole === 'coach' ? (
            /* ================= DEDICATED COACH PAGE ================= */
            <div className="space-y-4 sm:space-y-6 animate-in fade-in">
              <CoachPortalView
                activeSection={coachTab === 'coach-progress' ? 'progress' : 'clients'}
                currentCoach={currentUser}
                users={users}
                attendanceList={attendanceList}
                onRefresh={refreshData}
              />
            </div>
          ) : (
            /* ================= CUSTOMER / MEMBER PORTAL ================= */
            <div className="space-y-4 sm:space-y-6 animate-in fade-in">
              {currentUser && currentUser.role === 'member' ? (
                <>
                  {/* Customer Dashboard Header + Coach Assignment Status */}
                  <div className="p-3.5 sm:p-4 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-black border border-amber-400/50 text-amber-400 shrink-0">
                        <UserCheck className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight truncate">
                          Welcome, {currentUser.fullName}
                        </h2>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="text-[11px] text-slate-500">
                            {currentUser.membershipType}
                          </span>
                          {currentUser.assignedCoachName ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <Dumbbell className="w-3 h-3 text-emerald-600" />
                              <span>Coach: {currentUser.assignedCoachName}</span>
                            </span>
                          ) : currentUser.wantsCoach ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>Coach Request Pending Admin</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={handleRequestCoachLater}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-200 hover:border-amber-300 transition-colors"
                            >
                              <Dumbbell className="w-3 h-3 text-amber-600" />
                              <span>Hire a Coach</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsInstallModalOpen(true)}
                      className="hidden sm:inline-flex px-3 py-1.5 text-xs font-semibold rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 transition-colors items-center gap-1.5 whitespace-nowrap shadow-2xs shrink-0"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-600" />
                      <span>Install App</span>
                    </button>
                  </div>

                  {/* Customer Menus */}
                  {memberTab === 'member-pass' && (
                    <MemberPassView
                      currentUser={currentUser}
                      onRefresh={refreshData}
                    />
                  )}

                  {memberTab === 'member-planner' && (
                    <MemberWorkoutPlanner
                      currentUser={currentUser}
                      onRefresh={refreshData}
                    />
                  )}

                  {memberTab === 'member-bmi' && (
                    <MemberBMIReview
                      currentUser={currentUser}
                      onRefresh={refreshData}
                    />
                  )}

                  {memberTab === 'member-attendance' && (
                    <MemberAttendanceHistory
                      currentUser={currentUser}
                      attendanceList={attendanceList}
                    />
                  )}
                </>
              ) : (
                /* Customer Auth Gate */
                <div className="max-w-lg mx-auto bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl p-5 sm:p-8 text-center space-y-6 shadow-sm my-6">
                  <div>
                    <div className="w-14 h-14 mx-auto rounded-full bg-black text-amber-400 border border-amber-400/50 flex items-center justify-center mb-3 shadow-xs">
                      <UserCheck className="w-7 h-7" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-display">
                      OLYMPUS MEMBER ACCESS
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      Log in or sign up to access your daily attendance check-in, monthly workout planner, and age-based BMI calculator.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAuthOpen(true)}
                      className="flex-1 py-2.5 px-4 bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs border border-amber-400/30"
                    >
                      <LogIn className="w-4 h-4 text-amber-400" />
                      <span>Member Sign In</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAuthOpen(true)}
                      className="flex-1 py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-2xs"
                    >
                      <UserPlus className="w-4 h-4 text-slate-700" />
                      <span>Create New Account</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Global Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleLoginSuccess}
      />

      <PWAInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />

      <GymDirectPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setCustomPayAmount(undefined);
          setCustomPayItem(undefined);
        }}
        currentUser={currentUser}
        customAmount={customPayAmount}
        itemName={customPayItem}
        onPaymentSubmitted={refreshData}
      />

      <ReceiptModal
        sale={receiptSale}
        isOpen={!!receiptSale}
        onClose={() => setReceiptSale(null)}
      />
    </div>
  );
}
