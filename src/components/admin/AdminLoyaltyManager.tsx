import { useState } from 'react';
import {
  Award,
  Plus,
  Tag,
  Save,
  Trash2,
  Users,
  Search,
  CheckCircle2,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import { LoyaltyReward, User, GymSettings } from '../../types';
import { GymStorage } from '../../services/storage';

interface AdminLoyaltyManagerProps {
  users: User[];
  settings: GymSettings;
  onRefresh: () => void;
}

export function AdminLoyaltyManager({ users, settings, onRefresh }: AdminLoyaltyManagerProps) {
  const [rewards, setRewards] = useState<LoyaltyReward[]>(GymStorage.getRewards());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [pointsCost, setPointsCost] = useState(100);
  const [discountType, setDiscountType] = useState<'fixed' | 'percentage'>('fixed');
  const [discountValue, setDiscountValue] = useState(5.0);
  const [applicableTo, setApplicableTo] = useState<'All' | 'Dues' | 'Hydration'>('All');
  const [description, setDescription] = useState('');

  // Points configuration
  const [pointsPerVisit, setPointsPerVisit] = useState(settings.pointsPerAttendance || 10);
  const [pointsPerDollar, setPointsPerDollar] = useState(settings.pointsPerDollar || 1);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Manual point award
  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [pointsAdjustment, setPointsAdjustment] = useState(50);
  const [adjustmentReason, setAdjustmentReason] = useState('Promotional challenge winner');

  const members = users.filter((u) => u.role === 'member');
  const filteredMembers = members.filter((m) =>
    m.fullName.toLowerCase().includes(memberSearch.toLowerCase()) || m.email.toLowerCase().includes(memberSearch.toLowerCase())
  );

  const handleSavePointsRules = (e: React.FormEvent) => {
    e.preventDefault();
    GymStorage.updateSettings({
      pointsPerAttendance: pointsPerVisit,
      pointsPerDollar,
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
    onRefresh();
  };

  const handleCreateReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !code.trim()) return;

    GymStorage.saveReward({
      title: title.trim(),
      code: code.trim().toUpperCase(),
      pointsCost,
      discountType,
      discountValue,
      applicableTo,
      description: description.trim(),
      active: true,
    });

    setRewards(GymStorage.getRewards());
    setIsAddModalOpen(false);
    setTitle('');
    setCode('');
    setDescription('');
    onRefresh();
  };

  const handleDeleteReward = (id: string) => {
    GymStorage.deleteReward(id);
    setRewards(GymStorage.getRewards());
    onRefresh();
  };

  const handleAwardPoints = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberId) return;

    GymStorage.adjustUserPoints(selectedMemberId, pointsAdjustment, adjustmentReason);
    setSelectedMemberId('');
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Active Reward Vouchers</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono mt-1">
            {rewards.filter((r) => r.active).length}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Available for member redemption</div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Total Member Points in Circulation</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono mt-1">
            {members.reduce((sum, m) => sum + (m.loyaltyPoints || 0), 0)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Across {members.length} gym members</div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Attendance Reward Rate</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono mt-1">
            +{pointsPerVisit} pts
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Awarded automatically per visit check-in</div>
        </div>
      </div>

      {/* Two Column Section: Rewards Catalog on Left, Points Config & Award on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Rewards & Discount Vouchers (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Loyalty Reward Vouchers & Discount Codes</h3>
              <p className="text-xs text-slate-500">Configure vouchers members can purchase using earned points</p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="py-1.5 px-3 bg-black hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Reward</span>
            </button>
          </div>

          <div className="space-y-3">
            {rewards.map((reward) => (
              <div
                key={reward.id}
                className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{reward.title}</span>
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-white text-slate-800 border border-slate-200 text-[10px]">
                      {reward.code}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px]">{reward.description}</p>
                  <div className="flex items-center gap-3 pt-1 text-slate-600 font-mono text-[11px]">
                    <span>Cost: <strong>{reward.pointsCost} Points</strong></span>
                    <span>·</span>
                    <span>
                      Discount: {reward.discountType === 'percentage' ? `${reward.discountValue}% Off` : `₱${reward.discountValue} Off`}
                    </span>
                    <span>·</span>
                    <span>Scope: {reward.applicableTo}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteReward(reward.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-200"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Rule Settings & Points Adjustment (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Rules Configuration */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-200">
              Loyalty Earning Engine Settings (PHP ₱)
            </h3>

            <form onSubmit={handleSavePointsRules} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Points Awarded per Check-in Visit
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={pointsPerVisit}
                  onChange={(e) => setPointsPerVisit(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Points Ratio on Dues & POS Spending
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  max="10"
                  value={pointsPerDollar}
                  onChange={(e) => setPointsPerDollar(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-black hover:bg-slate-800 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{settingsSaved ? 'Saved Rules!' : 'Save Earning Rules'}</span>
              </button>
            </form>
          </div>

          {/* Manual Member Points Adjustment */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-200">
              Award Bonus Points to Member
            </h3>

            <form onSubmit={handleAwardPoints} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Select Member</label>
                <select
                  required
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                >
                  <option value="">-- Choose Member --</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.loyaltyPoints || 0} pts)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Points Delta (e.g. +50)</label>
                  <input
                    type="number"
                    required
                    value={pointsAdjustment}
                    onChange={(e) => setPointsAdjustment(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Reason</label>
                  <input
                    type="text"
                    value={adjustmentReason}
                    onChange={(e) => setAdjustmentReason(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!selectedMemberId}
                className="w-full py-2 bg-slate-900 hover:bg-black disabled:opacity-50 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Apply Points Adjustment</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Create Reward Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Create Discount Voucher</h3>

            <form onSubmit={handleCreateReward} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Voucher Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. $10 Off Dues, Free Towel"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Discount Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. PROMO10"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Points Cost</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={pointsCost}
                    onChange={(e) => setPointsCost(parseInt(e.target.value) || 10)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                  >
                    <option value="fixed">Fixed Dollar ($)</option>
                    <option value="percentage">Percentage (%)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Value ({discountType === 'percentage' ? '%' : '$'})
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Applicable Area</label>
                <select
                  value={applicableTo}
                  onChange={(e) => setApplicableTo(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                >
                  <option value="All">All Purchases & Dues</option>
                  <option value="Dues">Membership Dues Only</option>
                  <option value="Hydration">Hydration & Water Only</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Save $10 on renewal"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                  className="px-4 py-2 bg-black hover:bg-slate-800 text-white font-bold rounded-lg shadow-xs"
                >
                  Create Reward
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
