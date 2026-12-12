import { useState } from 'react';
import {
  Dumbbell,
  Users,
  Plus,
  Trash2,
  CheckCircle2,
  Activity,
  Search,
  Sparkles,
  X,
  TrendingUp,
  Clock,
  Scale,
  Target,
  CalendarDays,
} from 'lucide-react';
import { User, AssignedWorkoutPlan, AttendanceRecord } from '../../types';
import { GymStorage, getTodayDateString } from '../../services/storage';

interface CoachPortalViewProps {
  activeSection: 'clients' | 'progress';
  currentCoach: User;
  users: User[];
  attendanceList: AttendanceRecord[];
  onRefresh: () => void;
}

interface ExerciseFormItem {
  id: string;
  name: string;
  targetSets: number;
  targetReps: number;
  targetWeightKg: number;
  notes?: string;
}

const WORKOUT_TEMPLATES = [
  {
    title: 'Heavy Upper Body Hypertrophy Split',
    focusArea: 'Hypertrophy' as const,
    frequency: '3x / week (Mon-Wed-Fri)',
    coachNotes: 'Focus on 2-second eccentric tempo. Warm up thoroughly before heavy sets.',
    exercises: [
      { id: 't-1', name: 'Barbell Bench Press', targetSets: 4, targetReps: 8, targetWeightKg: 80, notes: 'Retract scapula & arch upper back' },
      { id: 't-2', name: 'Incline Dumbbell Press', targetSets: 3, targetReps: 10, targetWeightKg: 28, notes: 'Full chest stretch at bottom' },
      { id: 't-3', name: 'Barbell Bent-Over Row', targetSets: 4, targetReps: 8, targetWeightKg: 70, notes: 'Squeeze lats at top of movement' },
      { id: 't-4', name: 'Dumbbell Lateral Raises', targetSets: 4, targetReps: 15, targetWeightKg: 12, notes: 'Control on way down' },
      { id: 't-5', name: 'Overhead Tricep Extension', targetSets: 3, targetReps: 12, targetWeightKg: 24, notes: 'Keep elbows tucked' },
    ],
  },
  {
    title: 'Power & Strength Foundation (5x5)',
    focusArea: 'Strength' as const,
    frequency: '3x / week (Mon-Wed-Fri)',
    coachNotes: 'Linear progression. Rest 2 to 3 minutes between heavy compound sets.',
    exercises: [
      { id: 't-6', name: 'Barbell Back Squat', targetSets: 5, targetReps: 5, targetWeightKg: 100, notes: 'Break parallel depth' },
      { id: 't-7', name: 'Overhead Barbell Military Press', targetSets: 5, targetReps: 5, targetWeightKg: 50, notes: 'Tight core and glutes' },
      { id: 't-8', name: 'Conventional Deadlift', targetSets: 3, targetReps: 5, targetWeightKg: 130, notes: 'Reset between each rep' },
      { id: 't-9', name: 'Weighted Pull-Ups', targetSets: 3, targetReps: 6, targetWeightKg: 10, notes: 'Full hang to chin over bar' },
    ],
  },
  {
    title: 'Functional Conditioning & Core Shred',
    focusArea: 'Endurance' as const,
    frequency: '4x / week',
    coachNotes: 'High work capacity session. Keep transition between exercises under 45 seconds.',
    exercises: [
      { id: 't-10', name: 'Kettlebell Swings (Russian)', targetSets: 4, targetReps: 20, targetWeightKg: 24, notes: 'Snap hips forward forcefully' },
      { id: 't-11', name: 'Goblet Squats', targetSets: 4, targetReps: 15, targetWeightKg: 20, notes: 'Upright torso and knees out' },
      { id: 't-12', name: 'Hanging Leg / Knee Raises', targetSets: 3, targetReps: 15, targetWeightKg: 0, notes: 'Do not swing body' },
      { id: 't-13', name: 'Plank Hold', targetSets: 3, targetReps: 60, targetWeightKg: 0, notes: '60 seconds per set' },
    ],
  },
  {
    title: 'Beginner Full-Body Gym Introduction',
    focusArea: 'Hypertrophy' as const,
    frequency: '2-3x / week',
    coachNotes: 'Master movement mechanics first before increasing weight.',
    exercises: [
      { id: 't-14', name: 'Dumbbell Goblet Squat', targetSets: 3, targetReps: 12, targetWeightKg: 14, notes: 'Feet shoulder-width apart' },
      { id: 't-15', name: 'Dumbbell Flat Bench Press', targetSets: 3, targetReps: 10, targetWeightKg: 16, notes: 'Controlled tempo' },
      { id: 't-16', name: 'Seated Lat Pulldown', targetSets: 3, targetReps: 12, targetWeightKg: 40, notes: 'Pull bar to upper chest' },
      { id: 't-17', name: 'Standing Dumbbell Bicep Curls', targetSets: 3, targetReps: 12, targetWeightKg: 10, notes: 'No hip swing' },
    ],
  },
];

export function CoachPortalView({
  activeSection,
  currentCoach,
  users,
  attendanceList,
  onRefresh,
}: CoachPortalViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [progressClient, setProgressClient] = useState<User | null>(null);

  // Assign / Create Exercise Plan Modal State
  const [targetCustomer, setTargetCustomer] = useState<User | null>(null);
  const [planTitle, setPlanTitle] = useState('');
  const [focusArea, setFocusArea] = useState<'Strength' | 'Hypertrophy' | 'Cardio' | 'Endurance' | 'Recovery'>('Hypertrophy');
  const [frequency, setFrequency] = useState('3x / week (Mon-Wed-Fri)');
  const [coachNotes, setCoachNotes] = useState('');
  const [exercises, setExercises] = useState<ExerciseFormItem[]>([
    { id: 'ex-1', name: 'Barbell Bench Press', targetSets: 4, targetReps: 10, targetWeightKg: 60, notes: 'Warm up first' },
    { id: 'ex-2', name: 'Incline Dumbbell Flyes', targetSets: 3, targetReps: 12, targetWeightKg: 16, notes: 'Deep stretch' },
  ]);

  // Clients assigned by Admin specifically to this logged-in Coach
  const assignedClients = users.filter(
    (u) => u.role === 'member' && u.assignedCoachId === currentCoach.id
  );

  const filteredClients = assignedClients.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      (m.phone && m.phone.includes(searchQuery))
    );
  });

  const getClientProgress = (member: User) => {
    const workouts = GymStorage.getWorkouts(member.id);
    const bmiRecords = GymStorage.getBMIRecords(member.id);
    const visits = attendanceList.filter((a) => a.memberId === member.id);
    const today = getTodayDateString();
    const isInsideToday = visits.some((v) => v.date === today && v.status === 'Inside');

    const totalSets = workouts.reduce(
      (sum, w) => sum + w.exercises.reduce((exSum, e) => exSum + e.sets.length, 0),
      0
    );
    const doneSets = workouts.reduce(
      (sum, w) => sum + w.exercises.reduce((exSum, e) => exSum + e.sets.filter((s) => s.done).length, 0),
      0
    );
    const completionPct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;

    const latestBMI = bmiRecords[0];
    const estimatedBMI =
      latestBMI?.bmiValue ??
      (member.heightCm && member.weightKg
        ? Number((member.weightKg / Math.pow(member.heightCm / 100, 2)).toFixed(1))
        : null);

    return {
      workouts,
      bmiRecords,
      visits,
      isInsideToday,
      totalSets,
      doneSets,
      completionPct,
      latestBMI,
      estimatedBMI,
    };
  };

  const openPlanModal = (customer: User) => {
    setTargetCustomer(customer);
    if (customer.assignedWorkoutPlan) {
      setPlanTitle(customer.assignedWorkoutPlan.title);
      setFocusArea(customer.assignedWorkoutPlan.focusArea);
      setFrequency(customer.assignedWorkoutPlan.frequency);
      setCoachNotes(customer.assignedWorkoutPlan.coachNotes || '');
      setExercises(customer.assignedWorkoutPlan.exercises.map((e) => ({ ...e })));
    } else {
      setPlanTitle('Customized Training Regimen');
      setFocusArea('Hypertrophy');
      setFrequency('3x / week (Mon-Wed-Fri)');
      setCoachNotes('Focus on controlled tempo and full range of motion. Log each set after completion.');
      setExercises([
        { id: `ex-${Date.now()}-1`, name: 'Barbell Bench Press', targetSets: 4, targetReps: 10, targetWeightKg: 60, notes: 'Warm up first' },
        { id: `ex-${Date.now()}-2`, name: 'Barbell Bent-Over Row', targetSets: 4, targetReps: 10, targetWeightKg: 50, notes: 'Keep back flat' },
        { id: `ex-${Date.now()}-3`, name: 'Dumbbell Shoulder Press', targetSets: 3, targetReps: 12, targetWeightKg: 16, notes: 'Full lockout' },
      ]);
    }
  };

  const handleApplyTemplate = (idx: number) => {
    const tmpl = WORKOUT_TEMPLATES[idx];
    if (!tmpl) return;
    setPlanTitle(tmpl.title);
    setFocusArea(tmpl.focusArea);
    setFrequency(tmpl.frequency);
    setCoachNotes(tmpl.coachNotes);
    setExercises(
      tmpl.exercises.map((e, i) => ({
        id: `tmpl-ex-${Date.now()}-${i}`,
        name: e.name,
        targetSets: e.targetSets,
        targetReps: e.targetReps,
        targetWeightKg: e.targetWeightKg,
        notes: e.notes,
      }))
    );
  };

  const handleAddExerciseRow = () => {
    setExercises([
      ...exercises,
      {
        id: `ex-${Date.now()}-${exercises.length + 1}`,
        name: '',
        targetSets: 3,
        targetReps: 10,
        targetWeightKg: 20,
        notes: '',
      },
    ]);
  };

  const handleRemoveExerciseRow = (id: string) => {
    setExercises(exercises.filter((e) => e.id !== id));
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCustomer) return;

    const newPlan: AssignedWorkoutPlan = {
      id: `plan-${Date.now().toString(36)}`,
      title: planTitle.trim() || 'Customized Workout Routine',
      focusArea,
      frequency,
      assignedDate: getTodayDateString(),
      assignedByCoachId: currentCoach.id,
      assignedByCoachName: currentCoach.fullName,
      coachNotes: coachNotes.trim(),
      exercises: exercises.filter((ex) => ex.name.trim().length > 0),
    };

    GymStorage.assignWorkoutPlanToCustomer(targetCustomer.id, newPlan);
    setTargetCustomer(null);
    onRefresh();
  };

  // Aggregate stats across all assigned clients
  const clientProgressList = assignedClients.map((c) => ({
    client: c,
    stats: getClientProgress(c),
  }));
  const activePlansCount = assignedClients.filter((m) => m.assignedWorkoutPlan).length;
  const totalLoggedSessions = clientProgressList.reduce((sum, item) => sum + item.stats.workouts.length, 0);
  const totalSetsCompleted = clientProgressList.reduce((sum, item) => sum + item.stats.doneSets, 0);
  const avgCompletionPct =
    clientProgressList.length > 0
      ? Math.round(
          clientProgressList.reduce((sum, item) => sum + item.stats.completionPct, 0) /
            clientProgressList.length
        )
      : 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Coach Page Top Banner */}
      <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-black text-amber-400 border border-amber-400/40 shrink-0">
              {activeSection === 'progress' ? (
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
              ) : (
                <Dumbbell className="w-5 h-5 sm:w-6 sm:h-6" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight font-display uppercase leading-tight">
                  {activeSection === 'progress'
                    ? `${currentCoach.fullName} · CLIENT PROGRESS`
                    : `${currentCoach.fullName} · MY CLIENTS`}
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  Coach Page
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentCoach.specialization || 'Personal Fitness Coach'} ·{' '}
                {activeSection === 'progress'
                  ? 'Monitor workout completion, gym visits, and BMI progress for your assigned clients'
                  : 'View clients assigned to you by Admin and prescribe customized exercise plans'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 text-xs font-mono w-full md:w-auto">
            <div className="bg-slate-50 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200">
              <span className="text-slate-400 text-[10px] block uppercase font-semibold truncate">
                Clients
              </span>
              <span className="font-black text-slate-900 text-sm sm:text-base tabular-nums">
                {assignedClients.length}
              </span>
            </div>
            <div className="bg-slate-50 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200">
              <span className="text-slate-400 text-[10px] block uppercase font-semibold truncate">
                Plans
              </span>
              <span className="font-black text-amber-700 text-sm sm:text-base tabular-nums">
                {activePlansCount}
              </span>
            </div>
            <div className="bg-emerald-50/70 px-2.5 sm:px-3 py-2 rounded-xl border border-emerald-200">
              <span className="text-emerald-700 text-[10px] block uppercase font-semibold truncate">
                Avg Done
              </span>
              <span className="font-black text-emerald-900 text-sm sm:text-base tabular-nums">
                {avgCompletionPct}%
              </span>
            </div>
          </div>
        </div>

        {/* Search & Quick Info Row */}
        <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search your assigned clients by name or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm sm:text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-black"
            />
          </div>

          <div className="text-[11px] text-slate-500 font-mono">
            {totalLoggedSessions} sessions · {totalSetsCompleted} sets logged across your clients
          </div>
        </div>
      </div>

      {/* Empty State if Admin has not assigned any clients yet */}
      {filteredClients.length === 0 ? (
        <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-3 shadow-xs">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-sm">
            {assignedClients.length === 0 ? 'No Clients Assigned Yet' : 'No Matching Clients Found'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            {assignedClients.length === 0
              ? 'When the Gym Admin assigns a registered customer to you, they will automatically appear on your Coach Page so you can assign exercises and monitor their progress.'
              : 'Try adjusting your search query.'}
          </p>
        </div>
      ) : activeSection === 'clients' ? (
        /* ================= SECTION 1: MY CLIENTS & EXERCISE ASSIGNMENT ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredClients.map((member) => {
            const plan = member.assignedWorkoutPlan;
            const progress = getClientProgress(member);

            return (
              <div
                key={member.id}
                className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl p-4 sm:p-5 hover:border-slate-300 transition-all shadow-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  {/* Client Header */}
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="text-base font-bold text-slate-900 leading-tight truncate">
                          {member.fullName}
                        </h4>
                        {progress.isInsideToday && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>In Gym</span>
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                        <span className="text-[11px]">{member.phone || '—'}</span>
                        {member.age && (
                          <>
                            <span>·</span>
                            <span className="text-[11px]">{member.age} yrs</span>
                          </>
                        )}
                      </div>
                      {member.address && (
                        <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[260px]">
                          {member.address}
                        </div>
                      )}
                      {member.coachingGoal && (
                        <div className="text-[11px] text-amber-800 mt-1 flex items-center gap-1 font-medium">
                          <Target className="w-3 h-3 text-amber-600 shrink-0" />
                          <span className="truncate">Goal: {member.coachingGoal}</span>
                        </div>
                      )}
                    </div>

                    <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center font-mono shrink-0">
                      {member.fullName.charAt(0)}
                    </div>
                  </div>

                  {/* Quick Progress Strip */}
                  <div className="grid grid-cols-4 gap-1.5 sm:gap-2 py-2.5 px-2 text-center bg-slate-50 rounded-xl my-3 border border-slate-200/70">
                    <div>
                      <span className="text-[9px] sm:text-[10px] uppercase font-mono text-slate-400 block font-semibold">
                        Visits
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-slate-900 font-mono">
                        {progress.visits.length}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] sm:text-[10px] uppercase font-mono text-slate-400 block font-semibold">
                        Sessions
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-slate-900 font-mono">
                        {progress.workouts.length}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] sm:text-[10px] uppercase font-mono text-slate-400 block font-semibold">
                        Sets Done
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-emerald-700 font-mono">
                        {progress.doneSets}/{progress.totalSets}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] sm:text-[10px] uppercase font-mono text-slate-400 block font-semibold">
                        BMI
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-slate-900 font-mono">
                        {progress.estimatedBMI || '—'}
                      </span>
                    </div>
                  </div>

                  {/* Assigned Exercise Routine Section */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-amber-600" />
                        <span>Assigned Exercises</span>
                      </span>
                      {plan && (
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 truncate">
                          {plan.focusArea}
                        </span>
                      )}
                    </div>

                    {plan ? (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                        <div className="font-bold text-slate-900 flex items-center justify-between gap-2">
                          <span className="truncate">{plan.title}</span>
                          <span className="text-[10px] font-normal text-slate-400 shrink-0">
                            {plan.assignedDate}
                          </span>
                        </div>

                        {plan.coachNotes && (
                          <p className="text-[11px] text-slate-600 italic bg-white p-2 rounded-lg border border-slate-200/70">
                            "{plan.coachNotes}"
                          </p>
                        )}

                        <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                          {plan.exercises.map((ex, i) => (
                            <div
                              key={ex.id || i}
                              className="flex items-center justify-between text-[11px] py-1 px-2 bg-white rounded border border-slate-200"
                            >
                              <span className="font-semibold text-slate-800 truncate mr-2">
                                {ex.name}
                              </span>
                              <span className="font-mono text-slate-600 shrink-0 font-medium">
                                {ex.targetSets}×{ex.targetReps} @ {ex.targetWeightKg}kg
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-amber-50/50 border border-amber-200/60 rounded-xl text-center space-y-0.5">
                        <p className="text-xs text-amber-900 font-semibold">
                          No exercises assigned yet
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Tap Assign Exercises below to prescribe a tailored workout routine.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Actions: Monitor Progress + Assign Exercises */}
                <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setProgressClient(member)}
                    className="px-3 py-2 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-slate-700" />
                    <span>View Progress</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openPlanModal(member)}
                    className="px-3 py-2 text-xs font-bold rounded-xl bg-black hover:bg-slate-900 text-amber-400 border border-amber-400/40 flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Dumbbell className="w-3.5 h-3.5 text-amber-400" />
                    <span>{plan ? 'Update Exercises' : 'Assign Exercises'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ================= SECTION 2: DEDICATED CLIENT PROGRESS MONITOR ================= */
        <div className="space-y-4">
          {filteredClients.map((member) => {
            const stats = getClientProgress(member);
            return (
              <div
                key={member.id}
                className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4"
              >
                {/* Client Progress Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-black text-amber-400 border border-amber-400/40 flex items-center justify-center font-black text-sm font-display shrink-0">
                      {member.fullName.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-base font-bold text-slate-900 truncate">{member.fullName}</h3>
                        {stats.isInsideToday && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>In Gym Now</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {member.coachingGoal ? `Goal: ${member.coachingGoal}` : member.phone || member.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openPlanModal(member)}
                    className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-black hover:bg-slate-900 text-amber-400 border border-amber-400/40 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
                  >
                    <Dumbbell className="w-3.5 h-3.5" />
                    <span>{member.assignedWorkoutPlan ? 'Adjust Exercises' : 'Assign Exercises'}</span>
                  </button>
                </div>

                {/* Progress Bar & 4 KPIs */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">Overall Exercise Completion</span>
                    <span className="font-mono font-black text-slate-900">
                      {stats.completionPct}% ({stats.doneSets}/{stats.totalSets} sets)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all"
                      style={{ width: `${stats.completionPct}%` }}
                    />
                  </div>
                </div>

                {/* Detailed Progress Panels */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                  {/* Recent Workouts */}
                  <div className="lg:col-span-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5 text-amber-600" />
                        <span>Logged Workout Sessions ({stats.workouts.length})</span>
                      </span>
                    </div>

                    {stats.workouts.length === 0 ? (
                      <p className="text-xs text-slate-500 py-2">
                        No workout sessions logged by {member.fullName} yet.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {stats.workouts.slice(0, 4).map((w) => {
                          const wTotal = w.exercises.reduce((s, e) => s + e.sets.length, 0);
                          const wDone = w.exercises.reduce((s, e) => s + e.sets.filter((st) => st.done).length, 0);
                          const wPct = wTotal > 0 ? Math.round((wDone / wTotal) * 100) : 0;
                          return (
                            <div key={w.id} className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-bold text-slate-900 truncate">{w.title}</span>
                                <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                  {w.date} · <strong className="text-emerald-700">{wDone}/{wTotal} ({wPct}%)</strong>
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {w.exercises.map((ex) => {
                                  const dCount = ex.sets.filter((s) => s.done).length;
                                  return (
                                    <span
                                      key={ex.id}
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                                        dCount === ex.sets.length && ex.sets.length > 0
                                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                          : 'bg-slate-50 text-slate-700 border-slate-200'
                                      }`}
                                    >
                                      {ex.name}: {dCount}/{ex.sets.length}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Attendance & BMI Summary */}
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Attendance ({stats.visits.length} visits)</span>
                      </span>
                      {stats.visits.length === 0 ? (
                        <p className="text-[11px] text-slate-500">No gym visits recorded yet.</p>
                      ) : (
                        <div className="space-y-1 text-[11px]">
                          {stats.visits.slice(0, 3).map((v) => (
                            <div key={v.id} className="flex items-center justify-between bg-white px-2 py-1 rounded border border-slate-200">
                              <span className="font-mono font-semibold text-slate-800">{v.date}</span>
                              <span className="text-slate-500">{v.checkInTime}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Scale className="w-3.5 h-3.5 text-amber-600" />
                        <span>Body Metrics &amp; BMI</span>
                      </span>
                      {stats.latestBMI ? (
                        <div className="text-[11px] bg-white p-2 rounded border border-slate-200 flex items-center justify-between">
                          <div>
                            <span className="font-mono font-black text-slate-900">BMI {stats.latestBMI.bmiValue}</span>
                            <span className="text-slate-500 ml-1">({stats.latestBMI.category})</span>
                            <div className="text-[10px] text-slate-400">Logged {stats.latestBMI.date}</div>
                          </div>
                          <span className="font-mono font-bold text-slate-800">{stats.latestBMI.weightKg}kg</span>
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-500">
                          Est. BMI: <strong className="font-mono text-slate-800">{stats.estimatedBMI || '—'}</strong> · Weight: {member.weightKg || '—'}kg
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detailed Client Progress Monitor Modal (opened from My Clients cards) */}
      {progressClient && (() => {
        const stats = getClientProgress(progressClient);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
            <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 sm:p-6 my-4 relative max-h-[92dvh] overflow-y-auto space-y-5">
              <button
                type="button"
                onClick={() => setProgressClient(null)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-black hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 pb-3 border-b border-slate-200 pr-8">
                <div className="p-2.5 rounded-xl bg-black text-amber-400 border border-amber-400/40 shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-black text-slate-900 tracking-tight font-display uppercase truncate">
                    CLIENT PROGRESS · {progressClient.fullName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Monitored by <strong className="text-slate-800">{currentCoach.fullName}</strong>
                    {progressClient.coachingGoal ? ` · Goal: ${progressClient.coachingGoal}` : ''}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">Completion</span>
                  <span className="text-xl font-black font-mono text-slate-900">{stats.completionPct}%</span>
                  <span className="text-[10px] text-slate-500 block">
                    {stats.doneSets}/{stats.totalSets} sets done
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">Workouts</span>
                  <span className="text-xl font-black font-mono text-slate-900">{stats.workouts.length}</span>
                  <span className="text-[10px] text-slate-500 block">sessions logged</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">Gym Visits</span>
                  <span className="text-xl font-black font-mono text-slate-900">{stats.visits.length}</span>
                  <span className="text-[10px] text-slate-500 block">
                    {stats.visits[0] ? `Last: ${stats.visits[0].date}` : 'No visits yet'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">Current BMI</span>
                  <span className="text-xl font-black font-mono text-slate-900">{stats.estimatedBMI || '—'}</span>
                  <span className="text-[10px] text-slate-500 block">
                    {stats.latestBMI
                      ? `${stats.latestBMI.weightKg}kg · ${stats.latestBMI.category}`
                      : progressClient.weightKg
                        ? `${progressClient.weightKg} kg`
                        : 'Not logged'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-amber-600" />
                  <span>Workout Session Logs ({stats.workouts.length})</span>
                </h4>

                {stats.workouts.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
                    {progressClient.fullName} has not logged any workout sessions yet.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {stats.workouts.map((w) => {
                      const wTotal = w.exercises.reduce((s, e) => s + e.sets.length, 0);
                      const wDone = w.exercises.reduce((s, e) => s + e.sets.filter((st) => st.done).length, 0);
                      const wPct = wTotal > 0 ? Math.round((wDone / wTotal) * 100) : 0;

                      return (
                        <div key={w.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-slate-900 block truncate">{w.title}</span>
                              <span className="text-[10px] font-mono text-slate-500">
                                {w.date} · {w.focusArea}
                              </span>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                                wPct === 100
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {wDone}/{wTotal} sets ({wPct}%)
                            </span>
                          </div>

                          <div className="space-y-1">
                            {w.exercises.map((ex) => {
                              const doneCount = ex.sets.filter((s) => s.done).length;
                              return (
                                <div
                                  key={ex.id}
                                  className="flex items-center justify-between text-[11px] bg-white px-2.5 py-1 rounded border border-slate-200/80"
                                >
                                  <span className="font-medium text-slate-800 truncate mr-2">{ex.name}</span>
                                  <span className="font-mono text-slate-600 shrink-0">
                                    {doneCount}/{ex.sets.length} sets · {ex.targetWeightKg}kg
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setProgressClient(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const client = progressClient;
                    setProgressClient(null);
                    openPlanModal(client);
                  }}
                  className="px-4 py-2 text-xs font-bold bg-black hover:bg-slate-900 text-amber-400 rounded-xl border border-amber-400/40 flex items-center gap-1.5"
                >
                  <Dumbbell className="w-3.5 h-3.5" />
                  <span>{progressClient.assignedWorkoutPlan ? 'Update Exercises' : 'Assign Exercises'}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Assign / Update Exercises Modal */}
      {targetCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 sm:p-6 my-4 sm:my-8 relative max-h-[92dvh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setTargetCustomer(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-black hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-200 pr-8">
              <div className="p-2.5 rounded-xl bg-black text-amber-400 border border-amber-400/40 shrink-0">
                <Dumbbell className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-black text-slate-900 tracking-tight font-display uppercase truncate">
                  ASSIGN EXERCISES · {targetCustomer.fullName}
                </h3>
                <p className="text-xs text-slate-500">
                  Coach: <strong className="text-slate-800">{currentCoach.fullName}</strong>
                </p>
              </div>
            </div>

            {/* Template Quick Loader */}
            <div className="mb-4 p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
              <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Load Pre-Built Workout Template:</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {WORKOUT_TEMPLATES.map((tmpl, idx) => (
                  <button
                    key={tmpl.title}
                    type="button"
                    onClick={() => handleApplyTemplate(idx)}
                    className="px-2.5 py-1 text-xs font-semibold bg-white hover:bg-amber-100 text-slate-800 rounded-lg border border-amber-300 transition-all shadow-2xs"
                  >
                    {tmpl.title}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">
                    Plan Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={planTitle}
                    onChange={(e) => setPlanTitle(e.target.value)}
                    placeholder="e.g. Heavy Upper Body Split"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Focus Area
                  </label>
                  <select
                    value={focusArea}
                    onChange={(e) => setFocusArea(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
                  >
                    <option value="Hypertrophy">Hypertrophy (Muscle)</option>
                    <option value="Strength">Strength &amp; Power</option>
                    <option value="Cardio">Cardio Conditioning</option>
                    <option value="Endurance">High Rep Endurance</option>
                    <option value="Recovery">Mobility &amp; Recovery</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Recommended Frequency
                  </label>
                  <input
                    type="text"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    placeholder="e.g. 3x / week (Mon-Wed-Fri)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Coach Notes &amp; Form Cues
                  </label>
                  <input
                    type="text"
                    value={coachNotes}
                    onChange={(e) => setCoachNotes(e.target.value)}
                    placeholder="e.g. 2s pause at bottom, rest 90s between sets"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
                  />
                </div>
              </div>

              {/* Exercises Table */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-800 font-bold">
                    Prescribed Exercise Routine ({exercises.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddExerciseRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Exercise</span>
                  </button>
                </div>

                {/* Mobile Exercise Cards (< sm) */}
                <div className="sm:hidden space-y-2.5 max-h-72 overflow-y-auto pr-0.5">
                  {exercises.map((ex, index) => (
                    <div key={ex.id || index} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          required
                          value={ex.name}
                          onChange={(e) => {
                            const updated = [...exercises];
                            updated[index].name = e.target.value;
                            setExercises(updated);
                          }}
                          placeholder="Exercise name (e.g. Barbell Squat)"
                          className="flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-amber-400"
                        />
                        {exercises.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveExerciseRow(ex.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600"
                            title="Remove row"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">Sets</span>
                          <input
                            type="number"
                            min="1"
                            max="20"
                            value={ex.targetSets}
                            onChange={(e) => {
                              const updated = [...exercises];
                              updated[index].targetSets = parseInt(e.target.value) || 1;
                              setExercises(updated);
                            }}
                            className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-center text-sm"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">Reps</span>
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={ex.targetReps}
                            onChange={(e) => {
                              const updated = [...exercises];
                              updated[index].targetReps = parseInt(e.target.value) || 1;
                              setExercises(updated);
                            }}
                            className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-center text-sm"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">Weight (kg)</span>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={ex.targetWeightKg}
                            onChange={(e) => {
                              const updated = [...exercises];
                              updated[index].targetWeightKg = parseFloat(e.target.value) || 0;
                              setExercises(updated);
                            }}
                            className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-center text-sm"
                          />
                        </div>
                      </div>
                      <input
                        type="text"
                        value={ex.notes || ''}
                        onChange={(e) => {
                          const updated = [...exercises];
                          updated[index].notes = e.target.value;
                          setExercises(updated);
                        }}
                        placeholder="Notes / form cues"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-700"
                      />
                    </div>
                  ))}
                </div>

                {/* Tablet & Desktop Exercises Table (>= sm) */}
                <div className="hidden sm:block border border-slate-200 rounded-xl overflow-hidden">
                  <div className="max-h-64 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200 sticky top-0">
                        <tr>
                          <th className="p-2.5">Exercise Name</th>
                          <th className="p-2.5 w-20">Sets</th>
                          <th className="p-2.5 w-20">Reps</th>
                          <th className="p-2.5 w-24">Weight (kg)</th>
                          <th className="p-2.5">Notes</th>
                          <th className="p-2.5 w-10 text-center"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {exercises.map((ex, index) => (
                          <tr key={ex.id || index} className="hover:bg-slate-50/50">
                            <td className="p-2">
                              <input
                                type="text"
                                required
                                value={ex.name}
                                onChange={(e) => {
                                  const updated = [...exercises];
                                  updated[index].name = e.target.value;
                                  setExercises(updated);
                                }}
                                placeholder="e.g. Barbell Squat"
                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-amber-400"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                min="1"
                                max="20"
                                value={ex.targetSets}
                                onChange={(e) => {
                                  const updated = [...exercises];
                                  updated[index].targetSets = parseInt(e.target.value) || 1;
                                  setExercises(updated);
                                }}
                                className="w-full px-2 py-1 border border-slate-300 rounded font-mono text-center focus:outline-none focus:ring-1 focus:ring-amber-400"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                min="1"
                                max="100"
                                value={ex.targetReps}
                                onChange={(e) => {
                                  const updated = [...exercises];
                                  updated[index].targetReps = parseInt(e.target.value) || 1;
                                  setExercises(updated);
                                }}
                                className="w-full px-2 py-1 border border-slate-300 rounded font-mono text-center focus:outline-none focus:ring-1 focus:ring-amber-400"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={ex.targetWeightKg}
                                onChange={(e) => {
                                  const updated = [...exercises];
                                  updated[index].targetWeightKg = parseFloat(e.target.value) || 0;
                                  setExercises(updated);
                                }}
                                className="w-full px-2 py-1 border border-slate-300 rounded font-mono text-center focus:outline-none focus:ring-1 focus:ring-amber-400"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={ex.notes || ''}
                                onChange={(e) => {
                                  const updated = [...exercises];
                                  updated[index].notes = e.target.value;
                                  setExercises(updated);
                                }}
                                placeholder="Cues / warm up"
                                className="w-full px-2 py-1 border border-slate-300 rounded text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-400"
                              />
                            </td>
                            <td className="p-2 text-center">
                              {exercises.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveExerciseRow(ex.id)}
                                  className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                                  title="Remove row"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setTargetCustomer(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 font-bold text-xs text-amber-400 bg-black hover:bg-slate-900 rounded-xl shadow-md border border-amber-400/40 flex items-center gap-1.5 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save &amp; Assign Workout Plan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
