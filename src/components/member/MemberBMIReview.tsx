import { useState } from 'react';
import {
  Activity,
  Scale,
  Calendar,
  CheckCircle2,
  TrendingUp,
  History,
  Save,
  HelpCircle,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { User, BMIRecord } from '../../types';
import { GymStorage, getTodayDateString } from '../../services/storage';

interface MemberBMIReviewProps {
  currentUser: User;
  onRefresh: () => void;
}

export function MemberBMIReview({ currentUser, onRefresh }: MemberBMIReviewProps) {
  const [age, setAge] = useState<number>(currentUser.age || 26);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>(currentUser.gender || 'Male');
  const [heightCm, setHeightCm] = useState<number>(currentUser.heightCm || 178);
  const [weightKg, setWeightKg] = useState<number>(currentUser.weightKg || 76);
  const [activityLevel, setActivityLevel] = useState<'moderate' | 'heavy'>('moderate');
  const [notes, setNotes] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Compute BMI
  const heightM = heightCm / 100;
  const bmiValue = heightM > 0 ? parseFloat((weightKg / (heightM * heightM)).toFixed(1)) : 0;

  // Age-adjusted WHO Category
  let category: BMIRecord['category'] = 'Normal';
  let categoryColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
  let advice = '';

  if (bmiValue < 18.5) {
    category = 'Underweight';
    categoryColor = 'text-blue-700 bg-blue-50 border-blue-200';
    advice = 'Consider increasing caloric surplus with protein shakes and compound strength training.';
  } else if (bmiValue < 25.0) {
    category = 'Normal';
    categoryColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
    advice = 'Optimal athletic BMI baseline. Maintain balanced progressive overload and hydration.';
  } else if (bmiValue < 30.0) {
    category = 'Overweight';
    categoryColor = 'text-amber-700 bg-amber-50 border-amber-200';
    advice = 'Note: In muscular athletes, BMI may classify high lean muscle mass as overweight. Focus on body fat percentage.';
  } else if (bmiValue < 35.0) {
    category = 'Obesity Class I';
    categoryColor = 'text-red-700 bg-red-50 border-red-200';
    advice = 'Recommended: Consult with Olympus trainers for structured conditioning and caloric moderation.';
  } else {
    category = 'Obesity Class II+';
    categoryColor = 'text-red-800 bg-red-100 border-red-300';
    advice = 'Prioritize low-impact aerobic cardio, nutrition counseling, and physician-supervised progressive load.';
  }

  // Age specific insight
  let ageInsight = '';
  if (age < 25) {
    ageInsight = 'Age 18–24: Peak natural hormone output and bone mineral density growth period.';
  } else if (age < 45) {
    ageInsight = 'Age 25–44: Prime strength retention years. Prioritize compound resistance exercises.';
  } else {
    ageInsight = 'Age 45+: Maintaining muscle mass (sarcopenia prevention) is critical. Higher protein intake recommended.';
  }

  // Healthy weight range for height
  const minHealthyWeight = (18.5 * heightM * heightM).toFixed(1);
  const maxHealthyWeight = (24.9 * heightM * heightM).toFixed(1);
  const idealRange = `${minHealthyWeight} - ${maxHealthyWeight} kg`;

  // Basal Metabolic Rate (Mifflin-St Jeor)
  let bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === 'Male') bmr += 5;
  else bmr -= 161;
  const bmrKcal = Math.round(bmr);

  // Daily energy expenditure (TDEE) based on training activity
  const tdeeMultiplier = activityLevel === 'moderate' ? 1.55 : 1.725;
  const dailyCalories = Math.round(bmrKcal * tdeeMultiplier);

  const history = GymStorage.getBMIRecords(currentUser.id);

  const handleSaveAssessment = (e: React.FormEvent) => {
    e.preventDefault();

    GymStorage.saveBMIRecord({
      memberId: currentUser.id,
      date: getTodayDateString(),
      age,
      gender,
      heightCm,
      weightKg,
      bmiValue,
      category,
      idealWeightRange: idealRange,
      bmrKcal,
      dailyCaloriesRecommendation: dailyCalories,
      notes: notes.trim() || `${age} yr old ${gender} fitness review`,
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
    onRefresh();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 tracking-wide uppercase">
          Age-Based Body Mass Index (BMI) & Metabolic Review
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Review your BMI classified by age and gender standards, calculate daily caloric maintenance, and log progress over time.
        </p>
      </div>

      {/* Main Grid: Calculator on Left, Output & Insights on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form: Inputs (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider">
              Health Metrics Input
            </span>
            <span className="text-[11px] text-slate-500 font-mono">Olympus Standards</span>
          </div>

          <form onSubmit={handleSaveAssessment} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Current Age (Years)</label>
                <input
                  type="number"
                  min="14"
                  max="95"
                  required
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value) || 20)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Biological Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium focus:outline-none focus:border-black"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other / Non-binary</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Height (Centimeters)</label>
                <input
                  type="number"
                  min="120"
                  max="230"
                  required
                  value={heightCm}
                  onChange={(e) => setHeightCm(parseFloat(e.target.value) || 170)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:border-black"
                />
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                  ≈ {Math.floor(heightCm / 30.48)}&apos;{Math.round((heightCm % 30.48) / 2.54)}&quot;
                </span>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Weight (Kilograms)</label>
                <input
                  type="number"
                  step="0.1"
                  min="35"
                  max="250"
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(parseFloat(e.target.value) || 70)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:border-black"
                />
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                  ≈ {(weightKg * 2.20462).toFixed(1)} lbs
                </span>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Gym Training Frequency</label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
              >
                <option value="moderate">Moderate Training (3-4 days/week)</option>
                <option value="heavy">Intense Training (5-7 days/week)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Athlete Notes (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Weigh-in before breakfast"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>{saveSuccess ? 'Saved to Your Log!' : 'Save & Log BMI Record'}</span>
            </button>
          </form>
        </div>

        {/* Right Output: Scorecard & Visual Meters (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Main Result Card */}
          <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                  Calculated Body Mass Index
                </span>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-4xl font-extrabold text-slate-900 font-mono tabular-nums">
                    {bmiValue}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${categoryColor}`}>
                    {category}
                  </span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Ideal Weight Range</span>
                <span className="font-mono text-sm font-bold text-slate-900">{idealRange}</span>
              </div>
            </div>

            {/* Visual Barometer Indicator */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[9px] sm:text-[10px] font-mono text-slate-400 gap-1">
                <span>&lt;18.5</span>
                <span>18.5-24.9</span>
                <span>25-29.9</span>
                <span>30+</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex border border-slate-200">
                <div className="w-[18.5%] bg-blue-300" title="Underweight" />
                <div className="w-[30%] bg-emerald-400" title="Normal Healthy" />
                <div className="w-[25%] bg-amber-300" title="Overweight" />
                <div className="w-[26.5%] bg-red-400" title="Obesity" />
              </div>
            </div>

            {/* Age context & tailored coach advice */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-slate-700" />
                <span>Age {age} Training Guidance</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{ageInsight}</p>
              <p className="text-slate-700 font-medium leading-relaxed pt-1 border-t border-slate-200">
                {advice}
              </p>
            </div>

            {/* Energy expenditure cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-[10px] font-mono uppercase text-slate-400">Basal Metabolic (BMR)</div>
                <div className="text-lg font-mono font-bold text-slate-900 mt-0.5">
                  {bmrKcal} <span className="text-xs font-normal text-slate-500">kcal/day</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Base calorie burn at rest</div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-[10px] font-mono uppercase text-slate-400">Active Maintenance (TDEE)</div>
                <div className="text-lg font-mono font-bold text-slate-900 mt-0.5">
                  {dailyCalories} <span className="text-xs font-normal text-slate-500">kcal/day</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">To sustain training energy</div>
              </div>
            </div>
          </div>

          {/* Historical Assessments Log */}
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 font-mono uppercase">
                <History className="w-3.5 h-3.5 text-slate-600" />
                <span>Your BMI Progress History</span>
              </span>
              <span className="text-xs text-slate-400 font-mono">{history.length} records</span>
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No records yet. Hit &quot;Save &amp; Log BMI Record&quot; above.</p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                {history.map((rec) => (
                  <div key={rec.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-mono font-bold text-slate-900">
                        {rec.date} · {rec.weightKg} kg ({rec.heightCm} cm)
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Age {rec.age} · BMR: {rec.bmrKcal} kcal · {rec.notes || rec.category}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-sm text-slate-900">
                        BMI {rec.bmiValue}
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">
                        {rec.category}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
