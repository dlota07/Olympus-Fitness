import { useState } from 'react';
import {
  Dumbbell,
  ClipboardList,
  CalendarDays,
  Activity,
  Clock,
  LogOut,
  LogIn,
  UserCheck,
  Menu,
  X,
  Download,
  Smartphone,
  Users,
  TrendingUp,
} from 'lucide-react';
import { User, GymSettings, UserRole } from '../../types';
import { OlympusLogo } from '../common/OlympusLogo';

interface SidebarNavProps {
  currentRole: UserRole;
  currentUser: User | null;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onOpenAuth: () => void;
  onOpenInstall: () => void;
  onLogout: () => void;
  settings: GymSettings;
  pendingCoachRequestsCount?: number;
}

export function SidebarNav({
  currentRole,
  currentUser,
  activeTab,
  onTabChange,
  onOpenAuth,
  onOpenInstall,
  onLogout,
  pendingCoachRequestsCount = 0,
}: SidebarNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const adminMenuItems = [
    {
      id: 'attendance',
      label: 'Attendance & History',
      shortLabel: 'Attendance',
      icon: ClipboardList,
      desc: 'Live in/out & past logs',
      badge: undefined,
    },
    {
      id: 'coach-assign',
      label: 'Coach Assignment',
      shortLabel: 'Assign Coach',
      icon: Users,
      desc: 'Assign coaches to customers',
      badge: pendingCoachRequestsCount > 0 ? pendingCoachRequestsCount : undefined,
    },
  ];

  const coachMenuItems = [
    {
      id: 'coach-clients',
      label: 'My Clients & Exercises',
      shortLabel: 'My Clients',
      icon: Dumbbell,
      desc: 'Assign tailored workouts',
      badge: undefined,
    },
    {
      id: 'coach-progress',
      label: 'Client Progress Monitor',
      shortLabel: 'Progress',
      icon: TrendingUp,
      desc: 'Track sets, visits & BMI',
      badge: undefined,
    },
  ];

  const memberMenuItems = [
    { id: 'member-pass', label: 'Daily Check-In', shortLabel: 'Check-In', icon: UserCheck, desc: 'Live gym check-in & check-out', badge: undefined },
    { id: 'member-planner', label: 'Workout Month Planner', shortLabel: 'Planner', icon: CalendarDays, desc: 'Schedule & quantify sets/reps', badge: undefined },
    { id: 'member-bmi', label: 'Age-Based BMI Review', shortLabel: 'BMI', icon: Activity, desc: 'Body mass & health metrics', badge: undefined },
    { id: 'member-attendance', label: 'Visit History Logs', shortLabel: 'History', icon: Clock, desc: 'Past training sessions', badge: undefined },
  ];

  const activeMenuItems =
    currentRole === 'admin'
      ? adminMenuItems
      : currentRole === 'coach'
        ? coachMenuItems
        : memberMenuItems;

  const portalLabel =
    currentRole === 'admin'
      ? 'Admin Console'
      : currentRole === 'coach'
        ? 'Coach Page'
        : 'Customer Portal';

  const sectionLabel =
    currentRole === 'admin'
      ? 'Admin Operations'
      : currentRole === 'coach'
        ? 'Coach Workspace'
        : 'Customer Menus';

  const roleBadgeLabel =
    currentRole === 'admin'
      ? 'Gym Admin'
      : currentRole === 'coach'
        ? 'Registered Coach'
        : 'Customer';

  const handleSelectTab = (tabId: string) => {
    onTabChange(tabId);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile & Tablet Top Header (Stacked on top via flex-col lg:flex-row in App) */}
      <header className="lg:hidden sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-5 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <OlympusLogo className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-1 leading-none">
              <span className="font-display text-base font-extrabold tracking-tight text-slate-900">
                OLYMPUS
              </span>
              <span className="font-display text-base font-extrabold tracking-tight text-amber-500">
                FITNESS
              </span>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block truncate">
              {portalLabel}{currentUser ? ` · ${currentUser.fullName}` : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenInstall}
            className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-amber-600 transition-colors"
            title="Install App"
            aria-label="Install App"
          >
            <Download className="w-4 h-4 text-amber-600" />
          </button>

          {currentUser && (
            <button
              type="button"
              onClick={onLogout}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Log Out"
              aria-label="Log Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Backdrop for mobile/tablet drawer */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/45 backdrop-blur-xs"
        />
      )}

      {/* Desktop Sidebar & Mobile/Tablet Slide-Over Drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 max-w-[82vw] bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Brand Header */}
          <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <OlympusLogo className="w-10 h-10 shrink-0 drop-shadow-xs" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 leading-none">
                  <h1 className="font-display text-xl font-black tracking-wide text-slate-900 uppercase truncate">
                    Olympus
                  </h1>
                  <span className="font-display text-xl font-black tracking-wide text-amber-500 uppercase">
                    Fitness
                  </span>
                </div>
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1">
                  {portalLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-black hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Menu Sections */}
          <nav className="px-3 py-3 space-y-1">
            <div className="px-3 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold mb-1 flex items-center justify-between">
              <span>{sectionLabel}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            </div>

            {activeMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full p-2.5 rounded-lg text-left transition-colors flex items-center gap-3 border ${
                    isActive
                      ? 'bg-black text-white font-semibold border-amber-400/40 shadow-xs'
                      : 'text-slate-700 hover:bg-slate-50 border-transparent hover:border-slate-200'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-amber-400' : 'text-slate-500'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium leading-tight truncate flex items-center justify-between gap-2">
                      <span className="truncate">{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-mono font-black shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        isActive ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Bottom Utility Card: PWA Install */}
          <div className="p-3 mx-3 mt-auto space-y-2">
            <div className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                <span className="flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-slate-700" />
                  <span>Install App</span>
                </span>
                <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-1 py-0.5 rounded">
                  PWA
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-snug">
                Save to homescreen for fast full-screen access.
              </p>
              <button
                type="button"
                onClick={onOpenInstall}
                className="w-full py-1.5 px-3 bg-black hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs border border-amber-400/40 hover:border-amber-400"
              >
                <Download className="w-3 h-3 text-amber-400" />
                <span>Save to Home Screen</span>
              </button>
            </div>
          </div>
        </div>

        {/* User Account Footer Profile */}
        <div className="p-3 border-t border-slate-200 bg-white pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {currentUser ? (
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-full bg-black text-amber-400 border border-amber-400/50 flex items-center justify-center font-bold text-xs shrink-0">
                  {currentUser.fullName.charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {currentUser.fullName}
                  </div>
                  <div className="text-[10px] font-mono text-amber-700 truncate font-semibold">
                    {roleBadgeLabel}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="p-2 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full py-2 px-3 bg-black hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-xs border border-amber-400/30"
            >
              <LogIn className="w-3.5 h-3.5 text-amber-400" />
              <span>Sign In / Sign Up</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile & Tablet Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <div
          className={`grid ${
            activeMenuItems.length === 2 ? 'grid-cols-2' : 'grid-cols-4'
          } max-w-2xl mx-auto`}
        >
          {activeMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`flex flex-col items-center justify-center py-2.5 px-1 gap-1 transition-colors relative ${
                  isActive ? 'text-black' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-amber-500 rounded-full" />
                )}
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 ${isActive ? 'text-amber-600' : 'text-slate-400'}`}
                  />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-black text-[9px] font-mono font-black flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className={`text-[10px] sm:text-xs font-semibold truncate max-w-full ${isActive ? 'text-slate-900 font-bold' : ''}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
