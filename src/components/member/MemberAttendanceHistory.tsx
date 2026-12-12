import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { User, AttendanceRecord } from '../../types';

interface MemberAttendanceHistoryProps {
  currentUser: User;
  attendanceList: AttendanceRecord[];
}

export function MemberAttendanceHistory({
  currentUser,
  attendanceList,
}: MemberAttendanceHistoryProps) {
  const memberRecords = attendanceList.filter((a) => a.memberId === currentUser.id);

  const totalSessions = memberRecords.length;
  const estimatedWorkoutMinutes = memberRecords.reduce((sum, a) => sum + (a.durationMinutes || 60), 0);

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
      {/* Attendance Stats Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="p-3 sm:p-4 rounded-xl bg-white/95 backdrop-blur-xs border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 font-medium gap-1">
            <span className="truncate">Visits</span>
            <CheckCircle2 className="hidden sm:block w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1 sm:gap-2">
            <span className="text-xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">{totalSessions}</span>
            <span className="text-[10px] sm:text-xs text-slate-500 truncate">total</span>
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-white/95 backdrop-blur-xs border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 font-medium gap-1">
            <span className="truncate">Floor Time</span>
            <Clock className="hidden sm:block w-4 h-4 text-slate-700 shrink-0" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1 sm:gap-2">
            <span className="text-xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              {(estimatedWorkoutMinutes / 60).toFixed(1)}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 truncate">hrs</span>
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-white/95 backdrop-blur-xs border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 font-medium gap-1">
            <span className="truncate">Active Days</span>
            <Calendar className="hidden sm:block w-4 h-4 text-slate-700 shrink-0" />
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1 sm:gap-2">
            <span className="text-xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              {totalSessions}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 truncate">days</span>
          </div>
        </div>
      </div>

      {/* Attendance Log Cards (Mobile) & Table (Tablet/Desktop) */}
      <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Calendar className="w-4 h-4 text-slate-900 shrink-0" />
            <h3 className="font-bold text-slate-900 text-xs sm:text-sm truncate">Attendance History Logs</h3>
          </div>
          <span className="text-xs text-slate-500 font-mono shrink-0">{memberRecords.length} Entries</span>
        </div>

        {/* Mobile Cards (< sm) */}
        <div className="sm:hidden divide-y divide-slate-100">
          {memberRecords.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-slate-400">
              No visits recorded yet. Tap &quot;Check In to Olympus Gym&quot; when you arrive!
            </div>
          ) : (
            memberRecords.map((rec) => (
              <div key={rec.id} className="p-3.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-slate-900">{rec.date}</span>
                  {rec.status === 'Inside' ? (
                    <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-bold font-mono text-[10px]">
                      Inside Now
                    </span>
                  ) : (
                    <span className="text-slate-500 text-[11px]">Completed</span>
                  )}
                </div>
                <div className="flex items-center gap-4 font-mono text-[11px] text-slate-600">
                  <span>In: <strong className="text-slate-900">{rec.checkInTime}</strong></span>
                  <span>Out: <strong className="text-slate-700">{rec.checkOutTime || 'Active'}</strong></span>
                </div>
                {rec.notes && <div className="text-[11px] text-slate-500 italic">{rec.notes}</div>}
              </div>
            ))
          )}
        </div>

        {/* Tablet & Desktop Table (>= sm) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-mono uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Arrival Time</th>
                <th className="py-3 px-4 font-semibold">Departure</th>
                <th className="py-3 px-4 font-semibold">Session Notes</th>
                <th className="py-3 px-4 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {memberRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No visits recorded yet. Tap &quot;Check In to Olympus Gym&quot; when you arrive!
                  </td>
                </tr>
              ) : (
                memberRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{rec.date}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{rec.checkInTime}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{rec.checkOutTime || 'Active'}</td>
                    <td className="py-3 px-4 text-slate-600 italic">{rec.notes || 'Workout Session'}</td>
                    <td className="py-3 px-4 text-right">
                      {rec.status === 'Inside' ? (
                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-bold font-mono">
                          Inside Now
                        </span>
                      ) : (
                        <span className="text-slate-500">Completed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
