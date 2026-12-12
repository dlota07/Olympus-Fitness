import { useState } from 'react';
import {
  Users,
  UserCheck,
  Dumbbell,
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
  MapPin,
  Phone,
  Target,
  UserMinus,
} from 'lucide-react';
import { User } from '../../types';
import { GymStorage } from '../../services/storage';

interface AdminCoachAssignmentViewProps {
  users: User[];
  onRefresh: () => void;
}

type FilterMode = 'all' | 'requested' | 'assigned' | 'unassigned';

export function AdminCoachAssignmentView({ users, onRefresh }: AdminCoachAssignmentViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedCoachMap, setSelectedCoachMap] = useState<Record<string, string>>({});
  const [statusFeedback, setStatusFeedback] = useState<string>('');

  const coaches = users.filter((u) => u.role === 'coach');
  const customers = users.filter((u) => u.role === 'member');

  const pendingRequestsCount = customers.filter((c) => c.wantsCoach && !c.assignedCoachId).length;
  const assignedCount = customers.filter((c) => !!c.assignedCoachId).length;
  const skippedCount = customers.filter((c) => !c.wantsCoach && !c.assignedCoachId).length;

  const filteredCustomers = customers
    .filter((c) => {
      if (filterMode === 'requested') return !!c.wantsCoach && !c.assignedCoachId;
      if (filterMode === 'assigned') return !!c.assignedCoachId;
      if (filterMode === 'unassigned') return !c.assignedCoachId && !c.wantsCoach;
      return true;
    })
    .filter((c) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.fullName.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q)) ||
        (c.assignedCoachName && c.assignedCoachName.toLowerCase().includes(q))
      );
    })
    // Surface customers requesting a coach first
    .sort((a, b) => {
      const aPending = a.wantsCoach && !a.assignedCoachId ? 1 : 0;
      const bPending = b.wantsCoach && !b.assignedCoachId ? 1 : 0;
      if (aPending !== bPending) return bPending - aPending;
      return (b.joinDate || '').localeCompare(a.joinDate || '');
    });

  const showToast = (msg: string) => {
    setStatusFeedback(msg);
    setTimeout(() => setStatusFeedback(''), 3000);
  };

  const handleAssignCoach = (customer: User, coachId: string) => {
    if (!coachId) {
      GymStorage.assignCoachToCustomer(customer.id, undefined, undefined);
      showToast(`Removed coach assignment for ${customer.fullName}.`);
      onRefresh();
      return;
    }

    const coach = coaches.find((c) => c.id === coachId);
    if (!coach) return;

    GymStorage.assignCoachToCustomer(customer.id, coach.id, coach.fullName);
    showToast(`Assigned ${coach.fullName} to ${customer.fullName}.`);
    onRefresh();
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header & Summary Strip */}
      <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-black text-amber-400 border border-amber-400/40 shrink-0">
              <UserCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight font-display uppercase leading-tight">
                ADMIN COACH ASSIGNMENT
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Assign registered coaches to customers so coaches can prescribe exercises and monitor client progress.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 text-xs font-mono w-full md:w-auto">
            <div className="bg-amber-50/80 px-2.5 sm:px-3 py-2 rounded-xl border border-amber-200">
              <span className="text-amber-700 text-[10px] block uppercase font-semibold truncate">
                Requests
              </span>
              <span className="font-black text-amber-950 text-base sm:text-lg tabular-nums">
                {pendingRequestsCount}
              </span>
            </div>
            <div className="bg-emerald-50/80 px-2.5 sm:px-3 py-2 rounded-xl border border-emerald-200">
              <span className="text-emerald-700 text-[10px] block uppercase font-semibold truncate">
                Assigned
              </span>
              <span className="font-black text-emerald-950 text-base sm:text-lg tabular-nums">
                {assignedCount}
              </span>
            </div>
            <div className="bg-slate-50 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200">
              <span className="text-slate-500 text-[10px] block uppercase font-semibold truncate">
                Coaches
              </span>
              <span className="font-black text-slate-900 text-base sm:text-lg tabular-nums">
                {coaches.length}
              </span>
            </div>
          </div>
        </div>

        {/* Registered Coaches Roster */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Dumbbell className="w-3.5 h-3.5 text-amber-600" />
            <span>Registered Coaches ({coaches.length})</span>
          </div>

          {coaches.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
              No coaches registered yet. Coaches can sign up using the New Member &rarr; Coach option.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {coaches.map((coach) => {
                const clientCount = customers.filter((c) => c.assignedCoachId === coach.id).length;
                return (
                  <div
                    key={coach.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-black text-amber-400 border border-amber-400/50 flex items-center justify-center font-black text-xs shrink-0 font-display">
                        {coach.fullName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {coach.fullName}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {coach.specialization || 'Personal Fitness Coach'}
                        </div>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[10px] font-mono font-bold text-slate-700 shrink-0">
                      {clientCount} {clientCount === 1 ? 'Client' : 'Clients'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {statusFeedback && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusFeedback}</span>
        </div>
      )}

      {/* Filters & Search Bar */}
      <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl p-3.5 sm:p-4 space-y-3 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search customer by name, phone, or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm sm:text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-black"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All (${customers.length})` },
                { id: 'requested', label: `Requested Coach (${pendingRequestsCount})` },
                { id: 'assigned', label: `Assigned (${assignedCount})` },
                { id: 'unassigned', label: `Skipped (${skippedCount})` },
              ] as { id: FilterMode; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                  filterMode === tab.id
                    ? 'bg-black text-amber-400 border-amber-400/50'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Customers Assignment List */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-2.5 shadow-xs">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-sm">
            {customers.length === 0 ? 'No Registered Customers Yet' : 'No Customers Match This Filter'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {customers.length === 0
              ? 'When customers register via New Member, they will appear here for coach assignment.'
              : 'Try switching filters or clearing your search query.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          {filteredCustomers.map((customer) => {
            const currentDropdownValue =
              selectedCoachMap[customer.id] !== undefined
                ? selectedCoachMap[customer.id]
                : customer.assignedCoachId || customer.preferredCoachId || '';

            const isPendingRequest = !!customer.wantsCoach && !customer.assignedCoachId;
            const preferredCoachExists =
              customer.preferredCoachId && coaches.some((c) => c.id === customer.preferredCoachId);

            return (
              <div
                key={customer.id}
                className={`bg-white/95 backdrop-blur-xs rounded-2xl p-4 sm:p-5 border shadow-xs flex flex-col justify-between space-y-4 transition-all ${
                  isPendingRequest
                    ? 'border-amber-300 ring-1 ring-amber-200/70'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-3">
                  {/* Customer Header */}
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                          {customer.fullName}
                        </h3>
                        {customer.assignedCoachId ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Assigned</span>
                          </span>
                        ) : customer.wantsCoach ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                            <Clock className="w-3 h-3" />
                            <span>Requested Coach</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                            <span>Skipped Coach</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 mt-1">
                        {customer.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {customer.phone}
                          </span>
                        )}
                        {customer.age && <span>Age: {customer.age}</span>}
                      </div>

                      {customer.address && (
                        <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{customer.address}</span>
                        </div>
                      )}
                    </div>

                    <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center font-mono shrink-0">
                      {customer.fullName.charAt(0)}
                    </div>
                  </div>

                  {/* Customer Coaching Preference / Goal Info */}
                  {(customer.wantsCoach || customer.assignedCoachName) && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
                      {customer.assignedCoachName && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500 text-[11px]">Assigned Coach:</span>
                          <span className="font-bold text-slate-900 inline-flex items-center gap-1">
                            <Dumbbell className="w-3.5 h-3.5 text-amber-600" />
                            {customer.assignedCoachName}
                          </span>
                        </div>
                      )}

                      {customer.preferredCoachName && !customer.assignedCoachId && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500 text-[11px]">Preferred Coach:</span>
                          <span className="font-semibold text-amber-800">
                            {customer.preferredCoachName}
                          </span>
                        </div>
                      )}

                      {customer.coachingGoal && (
                        <div className="flex items-start gap-1.5 text-[11px] text-slate-600 pt-0.5">
                          <Target className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-slate-800">Goal:</strong> {customer.coachingGoal}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Quick Approve Preferred Coach Button */}
                  {isPendingRequest && preferredCoachExists && customer.preferredCoachId && (
                    <button
                      type="button"
                      onClick={() => handleAssignCoach(customer, customer.preferredCoachId!)}
                      className="w-full py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>Approve Preferred: {customer.preferredCoachName}</span>
                    </button>
                  )}
                </div>

                {/* Coach Selector & Assign Action */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    {customer.assignedCoachId ? 'Change Assigned Coach' : 'Assign a Coach'}
                  </label>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <select
                      value={currentDropdownValue}
                      onChange={(e) =>
                        setSelectedCoachMap((prev) => ({
                          ...prev,
                          [customer.id]: e.target.value,
                        }))
                      }
                      className="flex-1 px-3 py-2 text-sm sm:text-xs rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    >
                      <option value="">— Select Registered Coach —</option>
                      {coaches.map((c) => {
                        const count = customers.filter((m) => m.assignedCoachId === c.id).length;
                        return (
                          <option key={c.id} value={c.id}>
                            {c.fullName} ({count} {count === 1 ? 'client' : 'clients'})
                          </option>
                        );
                      })}
                    </select>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!currentDropdownValue}
                        onClick={() => handleAssignCoach(customer, currentDropdownValue)}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-black hover:bg-slate-900 disabled:opacity-40 text-amber-400 border border-amber-400/40 text-xs font-bold transition-colors whitespace-nowrap"
                      >
                        {customer.assignedCoachId ? 'Update' : 'Assign'}
                      </button>

                      {customer.assignedCoachId && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCoachMap((prev) => ({ ...prev, [customer.id]: '' }));
                            handleAssignCoach(customer, '');
                          }}
                          className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Remove Coach Assignment"
                          aria-label="Remove Coach Assignment"
                        >
                          <UserMinus className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
