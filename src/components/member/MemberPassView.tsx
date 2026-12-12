import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Clock,
  LogOut,
  UserCheck,
  Calendar,
} from 'lucide-react';
import { User, AttendanceRecord } from '../../types';
import { GymStorage, getTodayDateString } from '../../services/storage';

interface MemberPassViewProps {
  currentUser: User;
  onRefresh: () => void;
}

export function MemberPassView({ currentUser, onRefresh }: MemberPassViewProps) {
  const [activeSession, setActiveSession] = useState<AttendanceRecord | undefined>(() => {
    const list = GymStorage.getAttendanceByDate(getTodayDateString());
    return list.find((a) => a.memberId === currentUser.id && a.status === 'Inside');
  });

  useEffect(() => {
    const list = GymStorage.getAttendanceByDate(getTodayDateString());
    setActiveSession(list.find((a) => a.memberId === currentUser.id && a.status === 'Inside'));
  }, [currentUser]);

  const handleCheckIn = () => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });

    const record = GymStorage.checkInMember(
      {
        id: currentUser.id,
        fullName: currentUser.fullName,
        email: currentUser.email,
        membershipType: currentUser.membershipType,
        paymentStatus: currentUser.membershipStatus,
      },
      'Gym Session Entry'
    );

    setActiveSession(record);
    onRefresh();
  };

  const handleCheckOut = () => {
    if (activeSession) {
      GymStorage.checkOutMember(activeSession.id);
      setActiveSession(undefined);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Daily Gym Visit Check-In / Out Station (Focused Pure Attendance Recording) */}
      <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl p-4 sm:p-6 md:p-8 shadow-xs space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200 gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-black text-amber-400 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base sm:text-lg">Daily Attendance Check-In</h3>
              <p className="text-xs text-slate-500">
                Doors open at <strong className="text-slate-800">8:00 AM</strong> · Closes at <strong className="text-slate-800">9:00 PM</strong>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>
              {new Date().toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>

        {activeSession ? (
          /* Active Workout Session (Inside Floor) */
          <div className="p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </span>
                <span className="text-base font-bold text-slate-900">
                  Currently Inside Gym Floor
                </span>
              </div>
              <span className="text-xs font-mono text-emerald-800 font-bold bg-emerald-100/70 px-2.5 py-1 rounded-full border border-emerald-300">
                Floor Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-mono font-semibold">
                  Entry Check-In Time
                </span>
                <span className="font-mono font-extrabold text-slate-900 text-base">
                  {activeSession.checkInTime}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-mono font-semibold">
                  Session Notes
                </span>
                <span className="text-slate-700 font-medium truncate block text-sm mt-0.5">
                  {activeSession.notes || 'Workout Session'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckOut}
              className="w-full py-3 bg-white hover:bg-red-50 text-red-700 border border-red-200 font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <LogOut className="w-4 h-4 text-red-600" />
              <span>Log Check-Out for Today</span>
            </button>
          </div>
        ) : (
          /* Check-In Form */
          <div className="space-y-5">
            <p className="text-xs text-slate-600 leading-relaxed">
              Log your entry when arriving at Olympus Fitness Gym. Your check-in timestamp will immediately reflect on the admin monitor for recording.
            </p>

            <button
              type="button"
              onClick={handleCheckIn}
              className="w-full py-3.5 bg-black hover:bg-slate-900 text-amber-400 font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-md transition-all border border-amber-400/30 hover:scale-[1.01]"
            >
              <UserCheck className="w-5 h-5 text-amber-400" />
              <span>Check In to Olympus Gym</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
