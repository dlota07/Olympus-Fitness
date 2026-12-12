import { useState } from 'react';
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  DollarSign,
  ArrowUpRight,
  Check,
  X,
  FileCheck,
  Tag,
  Landmark,
  Smartphone,
} from 'lucide-react';
import { User, PaymentSubmission, PaymentStatus, GymSettings } from '../../types';
import { GymStorage } from '../../services/storage';

interface PaymentStatusTrackerProps {
  users: User[];
  paymentSubmissions: PaymentSubmission[];
  settings: GymSettings;
  onRefresh: () => void;
  onShowReceipt: (sale: any) => void;
}

export function PaymentStatusTracker({
  users,
  paymentSubmissions,
  settings,
  onRefresh,
}: PaymentStatusTrackerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [selectedMember, setSelectedMember] = useState<User | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(1500);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'GCash / Maya Transfer' | 'Bank Transfer' | 'Card'>('GCash / Maya Transfer');
  const [durationMonths, setDurationMonths] = useState<number>(1);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

  const members = users.filter((u) => u.role === 'member');

  // Stats calculation
  const totalPendingSubmissions = paymentSubmissions.filter((p) => p.status === 'Pending').length;
  const paidCount = members.filter((m) => m.membershipStatus === 'Paid').length;
  const pendingCount = members.filter((m) => m.membershipStatus === 'Pending' || m.membershipStatus === 'Overdue').length;
  const totalDuesOutstanding = members.reduce((sum, m) => sum + (m.balanceDue || 0), 0);

  // Filtered members list
  const filteredMembers = members.filter((m) => {
    const matchStatus = statusFilter === 'All' ? true : m.membershipStatus === statusFilter;
    const matchSearch =
      m.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.phone.includes(searchQuery);
    return matchStatus && matchSearch;
  });

  const handleApproveSubmission = (subId: string) => {
    GymStorage.resolvePaymentSubmission(subId, 'Approved');
    onRefresh();
  };

  const handleRejectSubmission = (subId: string) => {
    GymStorage.resolvePaymentSubmission(subId, 'Rejected');
    onRefresh();
  };

  const handleTogglePaymentStatus = (member: User, newStatus: PaymentStatus) => {
    GymStorage.updateUser(member.id, {
      membershipStatus: newStatus,
      balanceDue: newStatus === 'Paid' ? 0 : 1,
    });
    onRefresh();
  };

  const handleOpenRecordPayment = (member: User) => {
    setSelectedMember(member);
    setPaymentAmount(1500);
    setDiscountAmount(0);
    setIsRecordModalOpen(true);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;

    GymStorage.recordMemberPayment(selectedMember.id, paymentAmount, paymentMethod, durationMonths, discountAmount);
    setIsRecordModalOpen(false);
    setSelectedMember(null);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Top Metric Strip for Payment Status Monitoring (No Pass Amounts) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Paid Customers</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono tabular-nums">{paidCount}</span>
            <span className="text-xs text-slate-500">/ {members.length} recorded</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Pending / Unpaid Dues</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-amber-700 font-mono tabular-nums">{pendingCount}</span>
            <span className="text-xs text-slate-500">customers</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Recorded Customers</span>
            <span className="font-mono text-xs text-slate-400 font-bold">REGISTRY</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              {members.length}
            </span>
            <span className="text-xs text-slate-500">athletes</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Accepted Payment Channels</span>
            <Landmark className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-xs font-mono">
            <div className="text-slate-900 font-bold">BDO: 0092-8820-1928</div>
            <div className="text-amber-800 font-bold">GCash: 0917-882-0192</div>
          </div>
        </div>
      </div>

      {/* Pending Proofs Review Banner */}
      {paymentSubmissions.filter((p) => p.status === 'Pending').length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-300 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-amber-900" />
              <h3 className="text-sm font-bold text-amber-950">
                Member Payment Submissions Awaiting Approval ({totalPendingSubmissions})
              </h3>
            </div>
            <span className="text-xs text-amber-800">Verify reference number with merchant banking</span>
          </div>

          <div className="space-y-2">
            {paymentSubmissions
              .filter((p) => p.status === 'Pending')
              .map((sub) => (
                <div
                  key={sub.id}
                  className="p-3 bg-white border border-amber-200 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <span>{sub.memberName}</span>
                      <span className="font-mono text-amber-900 font-bold tabular-nums">
                        ₱{sub.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                      </span>
                      <span className="text-slate-500 font-normal">({sub.planType})</span>
                    </div>
                    <div className="text-slate-500 flex items-center gap-2 font-mono">
                      <span>Ref: <strong className="text-slate-800 select-all">{sub.referenceNumber}</strong></span>
                      <span>·</span>
                      <span className="text-amber-800 font-semibold">Via {sub.paymentMethod}</span>
                      <span>·</span>
                      <span>{sub.date}</span>
                    </div>
                    {sub.proofNote && (
                      <div className="text-slate-600 italic text-[11px]">&ldquo;{sub.proofNote}&rdquo;</div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRejectSubmission(sub.id)}
                      className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-red-700 hover:bg-slate-50 rounded border border-slate-200 transition-colors flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproveSubmission(sub.id)}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-black hover:bg-slate-800 rounded transition-colors flex items-center gap-1 shadow-2xs border border-amber-400/40"
                    >
                      <Check className="w-3.5 h-3.5 text-amber-400" />
                      <span>Approve & Mark Paid</span>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Members Payment Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        {/* Table Controls */}
        <div className="p-4 border-b border-slate-200 bg-white flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[260px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search member, email or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-black"
              />
            </div>

            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
              {(['All', 'Paid', 'Pending', 'Overdue'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                    statusFilter === st ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-600 hover:text-black'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-slate-500 font-mono">
            Showing {filteredMembers.length} member ledgers
          </div>
        </div>

        {/* Members Payment Status Table (No Pass Amounts) */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-mono uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Customer Name</th>
                <th className="py-3 px-4 font-semibold text-center">Payment Status</th>
                <th className="py-3 px-4 font-semibold text-center">Quick Toggle Status</th>
                <th className="py-3 px-4 font-semibold text-center">Renewal Date</th>
                <th className="py-3 px-4 font-semibold text-right">Log Note / Record</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{member.fullName}</div>
                    <div className="text-slate-500 text-[11px] font-mono">{member.email} · {member.phone}</div>
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span
                      className={`font-semibold px-2.5 py-1 rounded-full text-[11px] border inline-flex items-center gap-1 ${
                        member.membershipStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold'
                          : member.membershipStatus === 'Pending'
                          ? 'bg-amber-50 text-amber-800 border-amber-300 font-bold'
                          : 'bg-red-50 text-red-800 border-red-300 font-bold'
                      }`}
                    >
                      {member.membershipStatus === 'Paid' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      {member.membershipStatus === 'Pending' && <Clock className="w-3.5 h-3.5 text-amber-600" />}
                      {member.membershipStatus === 'Overdue' && <AlertCircle className="w-3.5 h-3.5 text-red-600" />}
                      <span>{member.membershipStatus}</span>
                    </span>
                  </td>

                  <td className="py-3 px-4 text-center">
                    <div className="inline-flex items-center gap-1.5">
                      {member.membershipStatus !== 'Paid' ? (
                        <button
                          type="button"
                          onClick={() => handleTogglePaymentStatus(member, 'Paid')}
                          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors shadow-2xs"
                        >
                          ✓ Mark Paid
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleTogglePaymentStatus(member, 'Pending')}
                          className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition-colors border border-slate-300"
                        >
                          Mark Unpaid
                        </button>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-4 text-center font-mono text-slate-700">
                    {member.expiryDate}
                  </td>

                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleOpenRecordPayment(member)}
                      className="px-3 py-1.5 bg-black hover:bg-slate-800 text-amber-400 rounded-lg text-xs font-bold transition-colors shadow-2xs border border-amber-400/30"
                    >
                      Record Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Payment Entry Modal */}
      {isRecordModalOpen && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-6 text-xs">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Record Membership Payment
            </h3>
            <p className="text-slate-500 mb-4">
              Member: <strong className="text-slate-800">{selectedMember.fullName}</strong> ({selectedMember.membershipType})
            </p>

            <form onSubmit={handleSavePayment} className="space-y-4">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Payment Method</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Cash', 'GCash / Maya Transfer', 'Bank Transfer', 'Card'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`py-1.5 px-2 rounded-lg border text-center font-bold text-xs transition-colors ${
                        paymentMethod === m
                          ? 'border-black bg-black text-white shadow-2xs'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Amount (₱)</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Discount (₱)</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Renewal Extension</label>
                <select
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                >
                  <option value="1">+1 Month</option>
                  <option value="3">+3 Months</option>
                  <option value="6">+6 Months</option>
                  <option value="12">+1 Year (VIP Renewal)</option>
                </select>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <div className="flex justify-between">
                  <span>Effective Net Total:</span>
                  <span className="font-mono font-bold text-slate-900 text-xs">
                    ₱{Math.max(0, paymentAmount - discountAmount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>New Status:</span>
                  <span className="text-emerald-700 font-bold">Paid (Active)</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
                  className="px-3.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 font-bold text-white bg-black hover:bg-slate-800 rounded-lg shadow-xs border border-amber-400/40"
                >
                  Confirm & Mark Paid (₱)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
