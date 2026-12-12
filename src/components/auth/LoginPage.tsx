import { useState } from 'react';
import {
  UserCheck,
  LogIn,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  User as UserIcon,
  Phone,
  MapPin,
  Calendar,
  UserPlus,
  Dumbbell,
  Award,
  SkipForward,
} from 'lucide-react';
import { User } from '../../types';
import { GymStorage } from '../../services/storage';
import { OlympusLogo } from '../common/OlympusLogo';
import gymLoginSilhouette from '../../assets/images/gym_login_silhouette_1797070708844.jpg';

interface LoginPageProps {
  onLoginSuccess: (user: User) => void;
  onOpenInstall?: () => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // New Account Registration fields
  const [regRole, setRegRole] = useState<'member' | 'coach'>('member');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regAge, setRegAge] = useState<number>(25);

  // Coach-specific field
  const [regSpecialization, setRegSpecialization] = useState('');

  // Customer-specific optional coach hiring section (skippable)
  const [wantsCoach, setWantsCoach] = useState<boolean>(false);
  const [preferredCoachId, setPreferredCoachId] = useState<string>('');
  const [coachingGoal, setCoachingGoal] = useState<string>('');

  const allUsers = GymStorage.getUsers();
  const registeredCoaches = allUsers.filter((u) => u.role === 'coach');
  const adminAccount = allUsers.find((u) => u.role === 'admin');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const query = identifier.trim().toLowerCase();
    const trimmedPin = pin.trim();

    if (!query && !trimmedPin) {
      setError('Please enter your name, email, or phone number.');
      return;
    }

    // 1. Check Admin Login (same unified Sign In form)
    const isAdminQuery =
      query === 'admin' ||
      query === 'olympus admin' ||
      (adminAccount &&
        (adminAccount.fullName.toLowerCase() === query ||
          adminAccount.email.toLowerCase() === query ||
          adminAccount.id.toLowerCase() === query));

    if (isAdminQuery || (!query && trimmedPin === '8820')) {
      if (adminAccount) {
        if (trimmedPin && trimmedPin !== '8820' && trimmedPin !== '1234' && trimmedPin.toLowerCase() !== 'admin') {
          setError('Incorrect admin PIN. Please check and try again.');
          return;
        }
        GymStorage.setCurrentUser(adminAccount);
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('olympus_active_session', 'true');
        }
        setSuccessMsg(`Welcome, ${adminAccount.fullName}!`);
        setTimeout(() => onLoginSuccess(adminAccount), 180);
        return;
      }
    }

    // 2. Match exact or partial Coach OR Customer account
    const matchesUser = (u: User) =>
      u.fullName.toLowerCase() === query ||
      u.email.toLowerCase() === query ||
      u.id.toLowerCase() === query ||
      u.fullName.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      (u.phone && query.length >= 4 && u.phone.replace(/\s+/g, '').includes(query.replace(/\s+/g, '')));

    // Prefer exact match first, then partial match across all registered Coaches and Customers
    const nonAdminUsers = allUsers.filter((u) => u.role === 'coach' || u.role === 'member');
    const exactMatch = nonAdminUsers.find(
      (u) =>
        u.fullName.toLowerCase() === query ||
        u.email.toLowerCase() === query ||
        u.id.toLowerCase() === query
    );

    // Also allow shorthand "coach" to open the primary coach if no exact match
    const found =
      exactMatch ||
      (query === 'coach' ? registeredCoaches[0] : undefined) ||
      nonAdminUsers.find(matchesUser);

    if (found) {
      GymStorage.setCurrentUser(found);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('olympus_active_session', 'true');
      }
      setSuccessMsg(`Welcome, ${found.fullName}!`);
      setTimeout(() => onLoginSuccess(found), 180);
      return;
    }

    setError('Account not found. Please check your details or tap New Member to register.');
  };

  const handleRegisterNewAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!regName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!regAddress.trim()) {
      setError('Please enter your address.');
      return;
    }

    const baseSlug = regName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
    const domain = regRole === 'coach' ? 'coach.olympus.ph' : 'gym.olympus.ph';
    const existingWithEmail = allUsers.some(
      (u) => u.email.toLowerCase() === `${baseSlug}@${domain}`
    );
    const cleanEmail = existingWithEmail
      ? `${baseSlug}${Date.now().toString().slice(-3)}@${domain}`
      : `${baseSlug}@${domain}`;

    if (regRole === 'coach') {
      const newCoach = GymStorage.registerUser({
        fullName: regName.trim(),
        email: cleanEmail,
        phone: regPhone.trim() || '—',
        address: regAddress.trim(),
        role: 'coach',
        specialization: regSpecialization.trim() || 'Personal Training & Fitness Coaching',
        membershipType: 'Annual VIP',
        membershipStatus: 'Paid',
        feeAmount: 0,
        balanceDue: 0,
        age: regAge,
        gender: 'Other',
        heightCm: 175,
        weightKg: 75,
        emergencyContact: '',
      });

      GymStorage.setCurrentUser(newCoach);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('olympus_active_session', 'true');
      }
      setSuccessMsg(`Welcome to the Coaching Team, ${newCoach.fullName}!`);
      setTimeout(() => onLoginSuccess(newCoach), 180);
      return;
    }

    // Customer Registration (with optional Hire a Coach request)
    const selectedPreferredCoach = wantsCoach && preferredCoachId
      ? registeredCoaches.find((c) => c.id === preferredCoachId)
      : undefined;

    const newCustomer = GymStorage.registerUser({
      fullName: regName.trim(),
      email: cleanEmail,
      phone: regPhone.trim() || '—',
      address: regAddress.trim(),
      role: 'member',
      membershipType: 'Regular Member',
      membershipStatus: 'Paid',
      feeAmount: 0,
      balanceDue: 0,
      age: regAge,
      gender: 'Other',
      heightCm: 170,
      weightKg: 68,
      emergencyContact: '',
      wantsCoach,
      preferredCoachId: selectedPreferredCoach?.id,
      preferredCoachName: selectedPreferredCoach?.fullName,
      coachingGoal: wantsCoach && coachingGoal.trim() ? coachingGoal.trim() : undefined,
    });

    GymStorage.setCurrentUser(newCustomer);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('olympus_active_session', 'true');
    }
    setSuccessMsg(`Welcome to Olympus Fitness Gym, ${newCustomer.fullName}!`);
    setTimeout(() => onLoginSuccess(newCustomer), 180);
  };

  return (
    <div className="min-h-[100dvh] relative flex flex-col justify-between selection:bg-black selection:text-amber-400 overflow-x-hidden bg-slate-950">
      {/* Full-bleed Gym Workout Silhouette Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={gymLoginSilhouette}
          alt="Athletes working out in gym silhouette"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-black/80" />
      </div>

      {/* Top Banner */}
      <header className="relative z-10 bg-black/60 backdrop-blur-md border-b border-white/10 px-3 sm:px-6 md:px-8 py-2.5 sm:py-3 pt-[max(0.625rem,env(safe-area-inset-top))]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <span className="font-semibold text-white truncate">Olympus Fitness Gym · Odiongan, Romblon PH</span>
          </div>

          <div className="text-slate-300 font-mono whitespace-nowrap">
            <strong className="text-amber-400">8:00 AM – 9:00 PM</strong> Daily
          </div>
        </div>
      </header>

      {/* Main Unified Sign In / New Member Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-3 py-5 sm:p-6 md:p-8">
        <div className="w-full max-w-[440px] sm:max-w-md bg-white/95 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl overflow-hidden">
          {/* Brand Header */}
          <div className="bg-gradient-to-b from-slate-950 via-black to-slate-900 text-white px-5 py-5 sm:p-6 text-center relative overflow-hidden border-b-4 border-amber-400">
            <div className="relative z-10 flex flex-col items-center">
              <div className="p-2 rounded-2xl bg-white/5 border border-amber-400/40 backdrop-blur-xs mb-2.5 shadow-lg">
                <OlympusLogo className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-md" />
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white font-display">
                OLYMPUS FITNESS GYM
              </h1>
              <p className="text-xs font-mono font-medium text-amber-400 mt-1">
                Hours: 8:00 AM – 9:00 PM Daily
              </p>
            </div>
          </div>

          {/* Mode Toggle: Sign In vs New Member */}
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/80">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
              className={`py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                mode === 'login'
                  ? 'border-black text-slate-900 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setSuccessMsg('');
              }}
              className={`py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                mode === 'register'
                  ? 'border-black text-slate-900 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>New Member</span>
            </button>
          </div>

          {/* Form Content */}
          <div className="p-4 sm:p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <div className="flex-1 leading-relaxed">{error}</div>
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <div className="flex-1 font-semibold">{successMsg}</div>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Name, Email or Phone
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Customer, Coach, or Admin name / email"
                      autoComplete="username"
                      className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all bg-white text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    PIN / Password (Optional)
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="Enter PIN or password"
                      autoComplete="current-password"
                      className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all bg-white text-slate-900"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-black hover:bg-slate-900 active:scale-[0.99] text-amber-400 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg border border-amber-400/30"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterNewAccount} className="space-y-3.5 text-xs">
                {/* Account Role Selector: Customer vs Coach */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Register As *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRegRole('member')}
                      className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                        regRole === 'member'
                          ? 'bg-black text-white border-amber-400 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          regRole === 'member'
                            ? 'bg-amber-400/20 text-amber-400'
                            : 'bg-white text-slate-500 border border-slate-200'
                        }`}
                      >
                        <UserIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs leading-tight">Customer</div>
                        <div
                          className={`text-[10px] truncate ${
                            regRole === 'member' ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          Gym Member
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRegRole('coach')}
                      className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                        regRole === 'coach'
                          ? 'bg-black text-white border-amber-400 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          regRole === 'coach'
                            ? 'bg-amber-400/20 text-amber-400'
                            : 'bg-white text-slate-500 border border-slate-200'
                        }`}
                      >
                        <Dumbbell className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs leading-tight">Coach</div>
                        <div
                          className={`text-[10px] truncate ${
                            regRole === 'coach' ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          Fitness Trainer
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder={regRole === 'coach' ? 'e.g. Coach Miguel Santos' : 'Enter full name'}
                      className="w-full pl-9 pr-3 py-2.5 text-base sm:text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Address *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
                      placeholder="Street, Barangay, City"
                      className="w-full pl-9 pr-3 py-2.5 text-base sm:text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Phone / Mobile Number
                    </label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+63 917 000 0000"
                        className="w-full pl-8 pr-2.5 py-2.5 text-base sm:text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Age (Years)
                    </label>
                    <div className="relative">
                      <Calendar className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="number"
                        min="12"
                        max="90"
                        value={regAge}
                        onChange={(e) => setRegAge(Number(e.target.value))}
                        className="w-full pl-8 pr-2.5 py-2.5 text-base sm:text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white text-slate-900"
                      />
                    </div>
                  </div>
                </div>

                {/* Coach Specialization Field */}
                {regRole === 'coach' ? (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Coaching Specialization (Optional)
                    </label>
                    <div className="relative">
                      <Award className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={regSpecialization}
                        onChange={(e) => setRegSpecialization(e.target.value)}
                        placeholder="e.g. Strength & Conditioning, Fat Loss, Mobility"
                        className="w-full pl-9 pr-3 py-2.5 text-base sm:text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white text-slate-900"
                      />
                    </div>
                  </div>
                ) : (
                  /* Optional Coach Hiring Section for Customers (Skippable) */
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-800 block leading-tight">
                          Hire a Personal Coach?
                        </span>
                        <span className="text-[10px] text-slate-500">
                          Optional — you can skip this section
                        </span>
                      </div>
                      {wantsCoach && (
                        <button
                          type="button"
                          onClick={() => {
                            setWantsCoach(false);
                            setPreferredCoachId('');
                            setCoachingGoal('');
                          }}
                          className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-slate-200/70 transition-colors"
                        >
                          <SkipForward className="w-3 h-3" />
                          <span>Skip</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setWantsCoach(false);
                          setPreferredCoachId('');
                          setCoachingGoal('');
                        }}
                        className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-all flex items-center justify-center gap-1.5 ${
                          !wantsCoach
                            ? 'bg-white border-slate-900 text-slate-900 shadow-2xs'
                            : 'bg-transparent border-slate-200 text-slate-500 hover:bg-white'
                        }`}
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        <span>Skip for Now</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setWantsCoach(true)}
                        className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-all flex items-center justify-center gap-1.5 ${
                          wantsCoach
                            ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-2xs'
                            : 'bg-transparent border-slate-200 text-slate-600 hover:bg-white'
                        }`}
                      >
                        <Dumbbell className="w-3.5 h-3.5 text-amber-600" />
                        <span>Yes, Hire Coach</span>
                      </button>
                    </div>

                    {wantsCoach && (
                      <div className="space-y-2.5 pt-2 border-t border-slate-200 animate-in fade-in">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Preferred Coach (Optional)
                          </label>
                          <select
                            value={preferredCoachId}
                            onChange={(e) => setPreferredCoachId(e.target.value)}
                            className="w-full px-2.5 py-2 text-base sm:text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                          >
                            <option value="">Let Admin Assign Available Coach</option>
                            {registeredCoaches.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.fullName}
                                {c.specialization ? ` · ${c.specialization}` : ''}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Fitness Goal (Optional)
                          </label>
                          <input
                            type="text"
                            value={coachingGoal}
                            onChange={(e) => setCoachingGoal(e.target.value)}
                            placeholder="e.g. Muscle gain, weight loss, strength"
                            className="w-full px-2.5 py-2 text-base sm:text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                          />
                        </div>

                        <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5 leading-snug">
                          Your coach request will be sent to Admin for coach assignment. Once assigned, your coach will prescribe exercises and monitor your progress.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl bg-black hover:bg-slate-900 active:scale-[0.99] text-amber-400 font-bold text-sm sm:text-xs transition-all flex items-center justify-center gap-1.5 shadow-md border border-amber-400/30"
                  >
                    {regRole === 'coach' ? (
                      <>
                        <Dumbbell className="w-4 h-4" />
                        <span>Register as Coach & Enter Portal</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Save Record & Enter Gym</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="relative z-10 bg-black/60 backdrop-blur-md border-t border-white/10 py-3 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-xs text-slate-300">
        <p>Olympus Fitness Gym &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
