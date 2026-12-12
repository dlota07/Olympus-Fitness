import { useState } from 'react';
import {
  Users,
  Clock,
  Search,
  UserCheck,
  LogOut,
  PlusCircle,
  Download,
  Calendar,
  History,
  ArrowDownUp,
  LogIn,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { AttendanceRecord, User } from '../../types';
import { GymStorage, getTodayDateString } from '../../services/storage';

interface AttendanceMonitorProps {
  attendanceList: AttendanceRecord[];
  users: User[];
  onCheckOut: (recordId: string) => void;
  onRefresh: () => void;
}

// Convert "08:00 AM", "09:15 AM", "04:30 PM", "14:30" to comparable minutes from midnight
function parseTimeToMinutes(timeStr: string | null | undefined): number {
  if (!timeStr) return 0;
  const isPM = /pm/i.test(timeStr);
  const isAM = /am/i.test(timeStr);
  const clean = timeStr.replace(/[^\d:]/g, '');
  const parts = clean.split(':');
  let hours = parseInt(parts[0] || '0', 10);
  const minutes = parseInt(parts[1] || '0', 10);

  if (isPM && hours < 12) hours += 12;
  if (isAM && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

export function AttendanceMonitor({
  attendanceList,
  users,
  onCheckOut,
  onRefresh,
}: AttendanceMonitorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [isWalkIn, setIsWalkIn] = useState(false);
  const [walkInName, setWalkInName] = useState('');
  const [manualNotes, setManualNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'inside' | 'completed'>('all');

  const todayStr = getTodayDateString();

  // Filter attendance by date & search query & status filter
  const dayRecords = attendanceList.filter((rec) => rec.date === selectedDate);

  // STRICT REQUIREMENT: Recent at the top based on timestamp (8:00 AM opening time is last/bottom)
  const sortedRecords = [...dayRecords].sort((a, b) => {
    // Determine most recent event time: checkout time if available, otherwise checkin time
    const timeA = parseTimeToMinutes(a.checkInTime);
    const timeB = parseTimeToMinutes(b.checkInTime);
    // Descending order: highest minutes (e.g. 9:30 AM = 570) at the top, lowest (8:00 AM = 480) at the bottom
    return timeB - timeA;
  });

  const filteredList = sortedRecords.filter((rec) => {
    const matchSearch =
      rec.memberName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (rec.memberEmail && rec.memberEmail.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (rec.membershipType && rec.membershipType.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'inside'
        ? rec.status === 'Inside'
        : rec.status === 'Completed';

    return matchSearch && matchStatus;
  });

  const insideGymCount = dayRecords.filter((a) => a.status === 'Inside').length;
  const checkedOutCount = dayRecords.filter((a) => a.status === 'Completed').length;
  const totalDayVisits = dayRecords.length;

  const isViewingToday = selectedDate === todayStr;

  const handleManualCheckIn = (e: React.FormEvent) => {
    e.preventDefault();

    if (isWalkIn) {
      if (!walkInName.trim()) return;
      GymStorage.checkInMember(
        {
          id: `walkin-${Date.now().toString(36)}`,
          fullName: `${walkInName.trim()} (Walk-in Guest)`,
          membershipType: 'Day Pass',
          paymentStatus: 'Paid',
        },
        manualNotes || 'Front Desk Manual Walk-in Check-in'
      );
    } else {
      if (!selectedMemberId) return;
      const member = users.find((u) => u.id === selectedMemberId);
      if (!member) return;

      GymStorage.checkInMember(
        {
          id: member.id,
          fullName: member.fullName,
          email: member.email,
          membershipType: member.membershipType,
          paymentStatus: member.membershipStatus,
        },
        manualNotes || 'Front Desk Manual Member Check-in'
      );
    }

    setIsManualModalOpen(false);
    setSelectedMemberId('');
    setWalkInName('');
    setManualNotes('');
    onRefresh();
  };

  const handleExportCSV = () => {
    const headers = 'Record ID,Member Name,Plan,Date,Check-In Time,Check-Out Time,Current Status,Notes\n';
    const rows = filteredList.map((r) =>
      `"${r.id}","${r.memberName}","${r.membershipType}","${r.date}","${r.checkInTime}","${r.checkOutTime || 'Active'}","${r.status}","${r.notes || ''}"`
    );
    const blob = new Blob([headers + rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `olympus_attendance_${selectedDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: First screen Coach sees */}
      <div className="p-4 sm:p-5 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <h1 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
                DAILY IN &amp; OUT ATTENDANCE DASHBOARD
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Live tracking of athletes entering and leaving Olympus Fitness Gym (8:00 AM – 9:00 PM).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex-1 sm:flex-none justify-center px-3 py-2 text-xs font-semibold text-slate-700 hover:text-black bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setIsManualModalOpen(true)}
              className="flex-1 sm:flex-none justify-center px-3.5 py-2 text-xs font-bold text-amber-400 bg-black hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs border border-amber-400/30"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Front Desk Check-In</span>
            </button>
          </div>
        </div>

        {/* Live Counters Strip */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4 sm:mt-5 pt-4 border-t border-slate-100">
          <div className="p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500 font-medium gap-1">
              <span className="truncate">Inside Floor</span>
              <span className="hidden sm:inline text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                ACTIVE
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-extrabold text-slate-900 font-mono tabular-nums">{insideGymCount}</span>
              <span className="text-[10px] sm:text-[11px] text-slate-500 truncate">in</span>
            </div>
          </div>

          <div className="p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500 font-medium gap-1">
              <span className="truncate">Checked Out</span>
              <LogOut className="hidden sm:block w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-extrabold text-slate-900 font-mono tabular-nums">{checkedOutCount}</span>
              <span className="text-[10px] sm:text-[11px] text-slate-500 truncate">out</span>
            </div>
          </div>

          <div className="p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500 font-medium gap-1">
              <span className="truncate">Day Total</span>
              <Users className="hidden sm:block w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-extrabold text-slate-900 font-mono tabular-nums">{totalDayVisits}</span>
              <span className="text-[10px] sm:text-[11px] text-slate-500 truncate">visits</span>
            </div>
          </div>
        </div>
      </div>

      {/* Date History Navigation & Quick Filters */}
      <div className="p-4 bg-white border border-slate-200 rounded-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider flex items-center gap-1.5 mr-1">
            <History className="w-4 h-4 text-slate-700" />
            <span>Attendance Date:</span>
          </span>

          <button
            type="button"
            onClick={() => setSelectedDate(todayStr)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              isViewingToday
                ? 'bg-black text-white shadow-xs'
                : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Today ({todayStr})
          </button>
        </div>

        {/* Custom Calendar Picker */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <span className="text-xs text-slate-500">Pick specific date:</span>
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 shadow-xs">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-slate-900 text-xs font-semibold focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* In/Out Records Table & Mobile Cards */}
      <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        {/* Table Toolbar */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search customer by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-base sm:text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-black"
            />
          </div>

          <div className="text-xs text-slate-500 font-mono self-end sm:self-auto">
            {dayRecords.length} attendance records
          </div>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredList.length === 0 ? (
            <div className="py-10 px-4 text-center text-slate-500">
              <UserCheck className="w-8 h-8 mx-auto mb-2 text-slate-400" />
              <p className="text-sm font-semibold text-slate-800">No attendance records found for {selectedDate}.</p>
              <p className="text-xs text-slate-400 mt-1">
                Athletes checking in appear here in real-time.
              </p>
            </div>
          ) : (
            filteredList.map((rec, index) => {
              const isInside = rec.status === 'Inside';
              return (
                <div key={rec.id} className="p-3.5 space-y-2.5 bg-white">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-slate-400">#{index + 1}</span>
                        <span className="font-bold text-slate-900 text-sm truncate">{rec.memberName}</span>
                      </div>
                      {rec.notes && (
                        <div className="text-[11px] text-slate-500 italic mt-0.5">{rec.notes}</div>
                      )}
                    </div>
                    {isInside ? (
                      <span className="inline-flex items-center gap-1 text-emerald-800 font-bold font-mono text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-300 shrink-0">
                        <LogIn className="w-3 h-3 text-emerald-600" />
                        <span>INSIDE</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-600 font-medium font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 shrink-0">
                        <CheckCircle2 className="w-3 h-3 text-slate-500" />
                        <span>OUT</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs pt-1">
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <span>
                        <span className="text-slate-400">IN: </span>
                        <strong className="text-slate-900">{rec.checkInTime}</strong>
                      </span>
                      <span>
                        <span className="text-slate-400">OUT: </span>
                        <strong className="text-slate-700">{rec.checkOutTime || '—'}</strong>
                      </span>
                    </div>

                    {isInside && (
                      <button
                        type="button"
                        onClick={() => onCheckOut(rec.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-lg bg-white hover:bg-red-50 text-red-700 border border-red-200 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Check Out</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Tablet & Desktop Table Body (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-mono uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Order</th>
                <th className="py-3 px-4 font-semibold">Customer Name</th>
                <th className="py-3 px-4 font-semibold text-center">Check-In Time</th>
                <th className="py-3 px-4 font-semibold text-center">Check-Out Time</th>
                <th className="py-3 px-4 font-semibold text-center">Live Flow State</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <UserCheck className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                    <p className="text-sm font-semibold text-slate-800">No attendance records found for {selectedDate}.</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Athletes checking in via the member pass or front desk check-in appear here in real-time.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredList.map((rec, index) => {
                  const isInside = rec.status === 'Inside';
                  const isFirst = index === 0;
                  const isOpeningTime = rec.checkInTime.includes('08:00') || rec.checkInTime.includes('8:00');

                  return (
                    <tr
                      key={rec.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        isInside ? 'bg-white' : 'bg-slate-50/40 text-slate-600'
                      }`}
                    >
                      {/* Chronological order index */}
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                        {isFirst ? (
                          <span className="font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                            LATEST #1
                          </span>
                        ) : isOpeningTime ? (
                          <span className="font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                            8:00 AM OPEN
                          </span>
                        ) : (
                          `#${index + 1}`
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          {rec.memberName}
                          {isInside && (
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="On Gym Floor" />
                          )}
                        </div>
                        {rec.memberEmail && (
                          <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                            {rec.memberEmail}
                          </div>
                        )}
                        {rec.notes && (
                          <div className="text-[10px] text-slate-500 italic mt-0.5">{rec.notes}</div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center font-mono text-slate-900 font-bold tabular-nums">
                        {rec.checkInTime}
                      </td>

                      <td className="py-3 px-4 text-center font-mono text-slate-600 tabular-nums">
                        {rec.checkOutTime || '—'}
                      </td>

                      <td className="py-3 px-4 text-center">
                        {isInside ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-800 font-bold font-mono text-xs bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-300">
                            <LogIn className="w-3.5 h-3.5 text-emerald-600" />
                            <span>INSIDE GYM</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium font-mono text-xs bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                            <CheckCircle2 className="w-3 h-3 text-slate-500" />
                            <span>OUT {rec.durationMinutes ? `(${rec.durationMinutes}m)` : ''}</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {isInside ? (
                          <button
                            type="button"
                            onClick={() => onCheckOut(rec.id)}
                            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg bg-white hover:bg-slate-100 text-red-700 border border-slate-300 transition-colors shadow-2xs"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Log Check-Out</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-mono">Logged</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Front Desk Check-in Modal */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900 mb-1">Manual Front-Desk Attendance Entry</h3>
            <p className="text-xs text-slate-500 mb-4">
              Log an athlete or walk-in guest visit to Olympus Fitness Gym.
            </p>

            <form onSubmit={handleManualCheckIn} className="space-y-4">
              <div className="flex items-center gap-4 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="attendType"
                    checked={!isWalkIn}
                    onChange={() => setIsWalkIn(false)}
                    className="accent-black"
                  />
                  <span className="text-slate-800 font-semibold">Registered Member</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="attendType"
                    checked={isWalkIn}
                    onChange={() => setIsWalkIn(true)}
                    className="accent-black"
                  />
                  <span className="text-slate-800 font-semibold">Walk-in Day Guest</span>
                </label>
              </div>

              {!isWalkIn ? (
                <div>
                  <label className="block text-xs text-slate-700 font-semibold mb-1">Select Member</label>
                  <select
                    required
                    value={selectedMemberId}
                    onChange={(e) => setSelectedMemberId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-black"
                  >
                    <option value="">-- Choose Member from Directory --</option>
                    {users
                      .filter((u) => u.role === 'member')
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.fullName} ({u.membershipType})
                        </option>
                      ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs text-slate-700 font-semibold mb-1">Walk-in Guest Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jordan Hayes"
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-black"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-700 font-semibold mb-1">Session Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Legs & Cardio session"
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-black"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-black hover:bg-slate-800 rounded-lg shadow-xs"
                >
                  Confirm Check In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
