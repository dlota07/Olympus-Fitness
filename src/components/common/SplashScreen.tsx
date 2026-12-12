import { useEffect } from 'react';
import { OlympusLogo } from './OlympusLogo';
import gymLoginSilhouette from '../../assets/images/gym_login_silhouette_1797070708844.jpg';

interface SplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

export function SplashScreen({ onComplete, durationMs = 1500 }: SplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, durationMs);

    return () => clearTimeout(timer);
  }, [durationMs, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-slate-950 text-white select-none animate-in fade-in duration-300 overflow-hidden">
      {/* Full-bleed Gym Workout Silhouette Background (matching Sign In screen) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src={gymLoginSilhouette}
          alt="Athletes working out in gym silhouette"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-black/80" />
      </div>

      {/* Top subtle bar */}
      <div className="relative z-10 w-full pt-[max(1.5rem,env(safe-area-inset-top))] px-4 sm:px-8 flex justify-between items-center text-xs text-slate-300 font-mono">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
          <span className="font-semibold text-white">OLYMPUS FITNESS GYM</span>
        </div>
        <button
          type="button"
          onClick={onComplete}
          className="text-slate-300 hover:text-amber-400 font-semibold uppercase tracking-wider text-[11px] px-2.5 py-1 rounded-lg hover:bg-white/10 transition-colors"
        >
          Skip &rarr;
        </button>
      </div>

      {/* Center Brand Identity */}
      <div className="relative z-10 flex flex-col items-center text-center px-5 max-w-md">
        <div className="relative mb-5 sm:mb-6">
          <div className="w-32 h-32 sm:w-44 sm:h-44 p-3 rounded-3xl bg-black/85 backdrop-blur-md border-2 border-amber-400 flex items-center justify-center shadow-2xl shadow-amber-400/20 animate-pulse">
            <OlympusLogo className="w-28 h-28 sm:w-40 sm:h-40 drop-shadow-md" />
          </div>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-display drop-shadow-md">
          OLYMPUS FITNESS GYM
        </h1>
        <p className="text-xs sm:text-sm text-amber-400 mt-2 font-mono font-semibold">
          Hours: 8:00 AM – 9:00 PM Daily
        </p>
      </div>

      {/* Clean Bottom Spacer */}
      <div className="relative z-10 pb-[max(1.5rem,env(safe-area-inset-bottom))]" />
    </div>
  );
}
