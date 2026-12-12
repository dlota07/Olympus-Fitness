import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Tag,
  Gift,
  Copy,
  Check,
  CreditCard,
  Droplets,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { User, LoyaltyReward } from '../../types';
import { GymStorage } from '../../services/storage';

interface MemberRewardsViewProps {
  currentUser: User;
  onRefresh: () => void;
}

export function MemberRewardsView({ currentUser, onRefresh }: MemberRewardsViewProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [redeemMessage, setRedeemMessage] = useState<string | null>(null);

  const rewards = GymStorage.getRewards().filter((r) => r.active);
  const points = currentUser.loyaltyPoints || 0;

  const handleRedeem = (reward: LoyaltyReward) => {
    const res = GymStorage.redeemReward(currentUser.id, reward.id);
    if (res.success) {
      setRedeemMessage(res.message);
      onRefresh();
    } else {
      alert(res.message);
    }
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header & Balance Card */}
      <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold mb-1">
            <Award className="w-4 h-4 text-slate-800" />
            <span>Olympus Loyalty & Rewards Program</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 tracking-wide uppercase">
            Your Loyalty Points Balance
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-md">
            Earn 10 points every time you check in at the gym, and 1 point for every $1 spent on dues, bottled water, or gear.
          </p>
        </div>

        {/* Big Points Badge */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center min-w-[160px] shrink-0">
          <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Available Points</span>
          <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono tabular-nums block my-0.5">
            {points}
          </span>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
            Active Athlete
          </span>
        </div>
      </div>

      {redeemMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{redeemMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setRedeemMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Rewards Catalog */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 uppercase font-mono tracking-wider flex items-center gap-2">
            <Tag className="w-4 h-4 text-slate-700" />
            <span>Available Vouchers & Reward Discounts</span>
          </h3>
          <span className="text-xs text-slate-500 font-mono">{rewards.length} rewards</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rewards.map((reward) => {
            const canAfford = points >= reward.pointsCost;
            return (
              <div
                key={reward.id}
                className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs flex flex-col justify-between space-y-4 hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {reward.applicableTo === 'Dues'
                        ? 'Membership Dues'
                        : reward.applicableTo === 'Hydration'
                        ? 'Water & Drinks'
                        : 'Storewide'}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-900 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                      {reward.pointsCost} Points
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900">{reward.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{reward.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded border border-slate-200">
                    <span className="text-[11px] font-mono font-bold text-slate-700">{reward.code}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(reward.code)}
                      className="text-slate-400 hover:text-slate-700"
                      title="Copy Code"
                    >
                      {copiedCode === reward.code ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRedeem(reward)}
                    disabled={!canAfford}
                    className={`py-1.5 px-3.5 rounded-lg text-xs font-bold transition-colors ${
                      canAfford
                        ? 'bg-black hover:bg-slate-800 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? 'Redeem Voucher' : `Need ${reward.pointsCost - points} more`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
