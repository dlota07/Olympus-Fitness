import { useState } from 'react';
import {
  CalendarDays,
  Plus,
  CheckCircle2,
  Circle,
  Dumbbell,
  Trash2,
  Edit2,
  Flame,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Save,
  Sparkles,
} from 'lucide-react';
import { WorkoutSessionPlan, ExerciseItem, User } from '../../types';
import { GymStorage, getTodayDateString, getOffsetDateString } from '../../services/storage';

interface MemberWorkoutPlannerProps {
  currentUser: User;
  onRefresh: () => void;
}

export function MemberWorkoutPlanner({ currentUser, onRefresh }: MemberWorkoutPlannerProps) {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newFocus, setNewFocus] = useState<WorkoutSessionPlan['focusArea']>('Hypertrophy');
  const [newNotes, setNewNotes] = useState('');

  // Exercise builder state inside new workout
  const [exercises, setExercises] = useState<ExerciseItem[]>([
    {
      id: 'ex-init-1',
      name: 'Barbell Bench Press',
      targetSets: 4,
      targetReps: 10,
      targetWeightKg: 75,
      sets: [
        { setNumber: 1, targetReps: 10, weightKg: 70, actualReps: 10, done: false },
        { setNumber: 2, targetReps: 10, weightKg: 75, actualReps: 10, done: false },
        { setNumber: 3, targetReps: 10, weightKg: 75, actualReps: 10, done: false },
        { setNumber: 4, targetReps: 10, weightKg: 75, actualReps: 10, done: false },
      ],
    },
  ]);

  const [tempExName, setTempExName] = useState('');
  const [tempSets, setTempSets] = useState(3);
  const [tempReps, setTempReps] = useState(10);
  const [tempWeight, setTempWeight] = useState(60);

  const workouts = GymStorage.getWorkouts(currentUser.id);
  const selectedDateWorkouts = workouts.filter((w) => w.date === selectedDate);
  const coachPlan = currentUser.assignedWorkoutPlan;

  const handleImportCoachPlan = () => {
    if (!coachPlan) return;
    const newWorkout: WorkoutSessionPlan = {
      id: `wko-${Date.now().toString(36)}`,
      memberId: currentUser.id,
      date: selectedDate,
      title: coachPlan.title,
      focusArea: coachPlan.focusArea,
      completed: false,
      notes: `Prescribed by Coach ${coachPlan.assignedByCoachName}. Form Note: ${coachPlan.coachNotes || 'Follow target reps & weights.'}`,
      exercises: coachPlan.exercises.map((e, idx) => ({
        id: `ex-${Date.now()}-${idx}`,
        name: e.name,
        targetSets: e.targetSets,
        targetReps: e.targetReps,
        targetWeightKg: e.targetWeightKg,
        notes: e.notes,
        sets: Array.from({ length: e.targetSets }, (_, sIdx) => ({
          setNumber: sIdx + 1,
          targetReps: e.targetReps,
          weightKg: e.targetWeightKg,
          actualReps: e.targetReps,
          done: false,
        })),
      })),
    };
    GymStorage.saveWorkout(newWorkout);
    onRefresh();
  };

  // Month navigation helpers
  const currentDateObj = new Date(selectedDate);
  const monthName = currentDateObj.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Generate 7-day strip centered on selected date
  const dayStrip: { date: string; dayNum: number; dayLabel: string; isToday: boolean; hasWorkout: boolean }[] = [];
  for (let i = -3; i <= 3; i++) {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const hasWk = workouts.some((w) => w.date === dateStr);
    dayStrip.push({
      date: dateStr,
      dayNum: d.getDate(),
      dayLabel: d.toLocaleDateString('default', { weekday: 'short' }),
      isToday: dateStr === getTodayDateString(),
      hasWorkout: hasWk,
    });
  }

  const handleToggleSet = (workoutId: string, exId: string, setNumber: number) => {
    GymStorage.toggleSetDone(workoutId, exId, setNumber);
    onRefresh();
  };

  const handleAddExerciseToForm = () => {
    if (!tempExName.trim()) return;

    const generatedSets = Array.from({ length: tempSets }, (_, idx) => ({
      setNumber: idx + 1,
      targetReps: tempReps,
      weightKg: tempWeight,
      actualReps: tempReps,
      done: false,
    }));

    const newEx: ExerciseItem = {
      id: `ex-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`,
      name: tempExName.trim(),
      targetSets: tempSets,
      targetReps: tempReps,
      targetWeightKg: tempWeight,
      sets: generatedSets,
    };

    setExercises([...exercises, newEx]);
    setTempExName('');
  };

  const handleRemoveExerciseFromForm = (id: string) => {
    setExercises(exercises.filter((e) => e.id !== id));
  };

  const handleSaveWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newSession: WorkoutSessionPlan = {
      id: `wko-${Date.now().toString(36)}`,
      memberId: currentUser.id,
      date: selectedDate,
      title: newTitle.trim(),
      focusArea: newFocus,
      completed: false,
      exercises,
      notes: newNotes.trim(),
    };

    GymStorage.saveWorkout(newSession);
    setIsAddModalOpen(false);
    setNewTitle('');
    setNewNotes('');
    onRefresh();
  };

  const handleDeleteWorkout = (id: string) => {
    if (window.confirm('Delete this workout plan?')) {
      GymStorage.deleteWorkout(id);
      onRefresh();
    }
  };

  // Workout metrics for the month
  const totalMonthWorkouts = workouts.length;
  const completedWorkouts = workouts.filter((w) => w.completed || w.exercises.every((e) => e.sets.every((s) => s.done))).length;
  const totalSetsLogged = workouts.reduce(
    (sum, w) => sum + w.exercises.reduce((exSum, e) => exSum + e.sets.filter((s) => s.done).length, 0),
    0
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header & KPI Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 tracking-wide uppercase">
            Workout Month Planner & Sets Tracker
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Plan your gym sessions, quantify set numbers, target repetitions, and track actual weights.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-black hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Plan Workout for {selectedDate}</span>
        </button>
      </div>

      {/* Coach-Assigned Regimen Banner (If assigned by Coach) */}
      {coachPlan && (
        <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50 to-orange-50/50 border border-amber-300/80 rounded-2xl shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-black text-amber-400 border border-amber-400/50">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-200/80 text-amber-950 border border-amber-300">
                    Coach Regimen
                  </span>
                  <span className="text-xs text-slate-600 font-medium">
                    Guided by <strong className="text-slate-900">{coachPlan.assignedByCoachName}</strong>
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {coachPlan.title}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={handleImportCoachPlan}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-black hover:bg-slate-900 text-amber-400 border border-amber-400/50 rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 hover:scale-[1.01]"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Load Into {selectedDate} Workout</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-1 border-t border-amber-200/70">
            <span>Focus: <strong className="text-slate-900">{coachPlan.focusArea}</strong></span>
            <span>·</span>
            <span>Frequency: <strong className="text-slate-900">{coachPlan.frequency}</strong></span>
            {coachPlan.coachNotes && (
              <>
                <span>·</span>
                <span className="italic text-slate-700">"{coachPlan.coachNotes}"</span>
              </>
            )}
          </div>

          {/* Exercise badges preview */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {coachPlan.exercises.map((ex, i) => (
              <span
                key={ex.id || i}
                className="px-2 py-0.5 text-[11px] bg-white rounded-lg border border-amber-200 text-slate-800 font-medium"
              >
                {ex.name} ({ex.targetSets}×{ex.targetReps} @ {ex.targetWeightKg}kg)
              </span>
            ))}
          </div>
        </div>
      )}

      {/* KPI Metric Strip */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="p-3 sm:p-4 rounded-xl bg-white/95 backdrop-blur-xs border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 font-medium gap-1">
            <span className="truncate">Scheduled</span>
            <CalendarDays className="hidden sm:block w-4 h-4 text-slate-700 shrink-0" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1 sm:gap-2">
            <span className="text-xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              {totalMonthWorkouts}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 truncate">plans</span>
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-white/95 backdrop-blur-xs border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 font-medium gap-1">
            <span className="truncate">Completed</span>
            <CheckCircle2 className="hidden sm:block w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1 sm:gap-2">
            <span className="text-xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              {completedWorkouts}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 truncate">/ {totalMonthWorkouts}</span>
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-white/95 backdrop-blur-xs border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 font-medium gap-1">
            <span className="truncate">Sets Done</span>
            <Dumbbell className="hidden sm:block w-4 h-4 text-slate-700 shrink-0" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1 sm:gap-2">
            <span className="text-xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              {totalSetsLogged}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 truncate">sets</span>
          </div>
        </div>
      </div>

      {/* 7-Day Interactive Calendar Strip */}
      <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider">
            {monthName}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const d = new Date(selectedDate);
                d.setDate(d.getDate() - 1);
                setSelectedDate(d.toISOString().split('T')[0]);
              }}
              className="p-1 rounded border border-slate-200 hover:bg-slate-100 text-slate-600"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(getTodayDateString())}
              className="px-2.5 py-1 text-[11px] font-semibold rounded border border-slate-200 hover:bg-slate-100 text-slate-700"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                const d = new Date(selectedDate);
                d.setDate(d.getDate() + 1);
                setSelectedDate(d.toISOString().split('T')[0]);
              }}
              className="p-1 rounded border border-slate-200 hover:bg-slate-100 text-slate-600"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {dayStrip.map((item) => {
            const isSelected = item.date === selectedDate;
            return (
              <button
                key={item.date}
                type="button"
                onClick={() => setSelectedDate(item.date)}
                className={`py-2 px-1 sm:py-3 sm:px-2 rounded-xl text-center border transition-all min-w-0 ${
                  isSelected
                    ? 'bg-black text-white border-black shadow-sm'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider opacity-75 truncate">
                  {item.dayLabel}
                </div>
                <div className="text-sm sm:text-lg font-bold font-mono my-0.5">
                  {item.dayNum}
                </div>
                <div className="flex items-center justify-center gap-0.5 sm:gap-1 mt-0.5 sm:mt-1 min-h-[12px]">
                  {item.hasWorkout && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-amber-400' : 'bg-slate-900'
                      }`}
                    />
                  )}
                  {item.isToday && (
                    <span className="text-[8px] sm:text-[9px] font-mono uppercase font-bold text-emerald-500">
                      Now
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Workout Session Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-slate-700" />
            <span>Planned Sessions for {selectedDate}</span>
          </h3>
          <span className="text-xs text-slate-500 font-mono">
            {selectedDateWorkouts.length} planned
          </span>
        </div>

        {selectedDateWorkouts.length === 0 ? (
          <div className="p-8 bg-slate-50 border border-slate-200 border-dashed rounded-xl text-center space-y-2">
            <Dumbbell className="w-8 h-8 mx-auto text-slate-400" />
            <p className="text-sm font-medium text-slate-700">No workout scheduled for {selectedDate}</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Ready to hit the gym? Plan your sets, repetitions, and targets for this day.
            </p>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-black hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Workout Plan</span>
            </button>
          </div>
        ) : (
          selectedDateWorkouts.map((workout) => (
            <div
              key={workout.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-5"
            >
              {/* Workout Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-slate-900">{workout.title}</h4>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200 uppercase">
                      {workout.focusArea}
                    </span>
                  </div>
                  {workout.notes && (
                    <p className="text-xs text-slate-500 mt-1 italic">{workout.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDeleteWorkout(workout.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100"
                    title="Delete Workout"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Exercises and Quantified Sets Table */}
              <div className="space-y-4">
                {workout.exercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-black text-white font-mono text-xs flex items-center justify-center font-bold">
                          {ex.targetSets}s
                        </span>
                        <div>
                          <div className="font-bold text-slate-900 text-xs sm:text-sm">{ex.name}</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            Target: {ex.targetSets} sets × {ex.targetReps} reps @ {ex.targetWeightKg} kg
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Sets Checklist with weights */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 pt-1">
                      {ex.sets.map((s) => (
                        <button
                          key={s.setNumber}
                          type="button"
                          onClick={() => handleToggleSet(workout.id, ex.id, s.setNumber)}
                          className={`p-2.5 rounded-lg border text-left transition-all flex items-center justify-between ${
                            s.done
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                          }`}
                        >
                          <div>
                            <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                              Set {s.setNumber}
                            </div>
                            <div className="text-xs font-mono font-bold">
                              {s.weightKg}kg × {s.actualReps}
                            </div>
                          </div>
                          {s.done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Workout Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-slate-900" />
                <h3 className="font-bold text-slate-900 text-base">Plan New Workout Session</h3>
              </div>
              <span className="text-xs font-mono text-slate-500 font-semibold">{selectedDate}</span>
            </div>

            <form onSubmit={handleSaveWorkout} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Workout Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chest & Shoulders Hypertrophy, Deadlift Day"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Focus Area</label>
                  <select
                    value={newFocus}
                    onChange={(e) => setNewFocus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
                  >
                    <option value="Strength">Strength &amp; Power</option>
                    <option value="Hypertrophy">Hypertrophy (Muscle Growth)</option>
                    <option value="Cardio">Cardio &amp; Conditioning</option>
                    <option value="Endurance">Muscular Endurance</option>
                    <option value="Recovery">Active Recovery &amp; Mobility</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Session Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              {/* Exercise List in Form */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <label className="block text-slate-700 font-semibold">Planned Exercises & Sets ({exercises.length})</label>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {exercises.map((ex, idx) => (
                    <div
                      key={ex.id}
                      className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-slate-900 text-xs">{idx + 1}. {ex.name}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {ex.targetSets} sets × {ex.targetReps} reps @ {ex.targetWeightKg} kg
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveExerciseFromForm(ex.id)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Inline Quick Add Exercise */}
                <div className="p-3 bg-slate-100 border border-slate-200 rounded-lg space-y-2 mt-2">
                  <div className="font-semibold text-slate-800 text-[11px]">Add Exercise to Routine</div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      placeholder="Exercise Name (e.g. Pull-ups)"
                      value={tempExName}
                      onChange={(e) => setTempExName(e.target.value)}
                      className="sm:col-span-4 px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 text-xs"
                    />
                    <div>
                      <span className="text-[10px] text-slate-500">Sets</span>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={tempSets}
                        onChange={(e) => setTempSets(parseInt(e.target.value) || 1)}
                        className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-900 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500">Reps / Set</span>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={tempReps}
                        onChange={(e) => setTempReps(parseInt(e.target.value) || 1)}
                        className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-900 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500">Weight (kg)</span>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={tempWeight}
                        onChange={(e) => setTempWeight(parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-900 text-xs font-mono"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={handleAddExerciseToForm}
                        disabled={!tempExName.trim()}
                        className="w-full py-1.5 px-2 bg-slate-900 hover:bg-black disabled:opacity-50 text-white rounded text-xs font-semibold"
                      >
                        + Add Set
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Session Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Remember to stretch hamstrings after workout"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTitle.trim()}
                  className="px-4 py-2 bg-black hover:bg-slate-800 text-white font-bold rounded-lg shadow-xs"
                >
                  Save Workout Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
