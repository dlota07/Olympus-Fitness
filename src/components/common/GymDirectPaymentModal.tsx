import { useState, useEffect } from 'react';
import { X, Copy, Check, ArrowRight, Building2, Smartphone, Landmark, CheckCircle2 } from 'lucide-react';
import { GymSettings, User } from '../../types';
import { GymStorage } from '../../services/storage';

interface GymDirectPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: User | null;
  customAmount?: number;
  itemName?: string;
  onPaymentSubmitted?: () => void;
}

export function GymDirectPaymentModal({
  isOpen,
  onClose,
  currentUser,
  customAmount,
  itemName,
  onPaymentSubmitted,
}: GymDirectPaymentModalProps) {
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedGCash, setCopiedGCash] = useState(false);
  const [settings, setSettings] = useState<GymSettings>(GymStorage.getSettings());
  const [refNumber, setRefNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'GCash / Maya Transfer' | 'Bank Transfer'>('GCash / Maya Transfer');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const amountToPay =
    customAmount !== undefined
      ? customAmount
      : currentUser?.balanceDue && currentUser.balanceDue > 0
      ? currentUser.balanceDue
      : currentUser?.feeAmount || 1500;

  useEffect(() => {
    if (isOpen) {
      setSettings(GymStorage.getSettings());
      setSubmitSuccess(false);
      setRefNumber('');
      setNotes('');
    }
  }, [isOpen]);

  const handleCopyBank = () => {
    navigator.clipboard.writeText('0092-8820-1928');
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  const handleCopyGCash = () => {
    navigator.clipboard.writeText('0917-882-0192');
    setCopiedGCash(true);
    setTimeout(() => setCopiedGCash(false), 2000);
  };

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refNumber.trim() || !currentUser) return;

    setIsSubmitting(true);
    setTimeout(() => {
      GymStorage.submitPaymentProof({
        memberId: currentUser.id,
        memberName: currentUser.fullName,
        memberEmail: currentUser.email,
        amount: amountToPay,
        planType: currentUser.membershipType,
        paymentMethod,
        referenceNumber: refNumber.trim(),
        proofNote: notes.trim() || `Paid ₱${amountToPay.toLocaleString()} via ${paymentMethod} for ${itemName || currentUser.membershipType}`,
      });

      setIsSubmitting(false);
      setSubmitSuccess(true);
      if (onPaymentSubmitted) onPaymentSubmitted();
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-black hover:bg-slate-100 transition-colors"
          title="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-black border border-amber-400/50 text-amber-400 flex items-center justify-center font-bold shadow-xs">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Olympus Gym Direct Payment</span>
              <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-300">
                Philippine Peso (₱)
              </span>
            </h3>
            <p className="text-xs text-slate-500 font-mono">
              Official Bank & E-Wallet Transfer Details
            </p>
          </div>
        </div>

        {submitSuccess ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900">Transfer Reference Submitted</h4>
              <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto">
                Thank you! Your reference <strong>{refNumber}</strong> has been forwarded to the Olympus admin front desk for verification.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-black hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors border border-amber-400/30"
            >
              Done & Return to App
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Amount Due Card in Gold & Black */}
            <div className="p-4 rounded-xl bg-black text-white border border-amber-400/40 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-bold block">
                  {itemName ? `Item: ${itemName}` : 'Total Amount Payable'}
                </span>
                <span className="text-2xl font-black text-white font-mono tabular-nums tracking-tight">
                  ₱{amountToPay.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                PHP Currency
              </span>
            </div>

            {/* Official Philippine Accounts Grid */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider flex items-center justify-between">
                <span>Select Transfer Channel:</span>
                <span className="text-[11px] text-slate-400 font-normal">Direct transfer without QR</span>
              </div>

              {/* BDO Bank Card */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-slate-800 font-bold text-xs">
                    BDO
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">BDO Unibank (Current Account)</div>
                    <div className="text-[11px] font-mono text-slate-600 select-all font-semibold">
                      0092-8820-1928
                    </div>
                    <div className="text-[10px] text-slate-400">Account Name: Olympus Fitness Gym Philippines Corp.</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyBank}
                  className="px-2.5 py-1.5 text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 rounded-lg flex items-center gap-1 transition-colors"
                >
                  {copiedBank ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-600" />}
                  <span>{copiedBank ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* GCash / Maya Mobile Card */}
              <div className="p-3 bg-amber-50/50 border border-amber-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500 text-black flex items-center justify-center font-bold text-xs shadow-2xs">
                    PHP
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">GCash / Maya Mobile Transfer</div>
                    <div className="text-[11px] font-mono text-amber-900 select-all font-bold">
                      0917-882-0192
                    </div>
                    <div className="text-[10px] text-slate-500">Account Name: Olympus Fitness Gym</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyGCash}
                  className="px-2.5 py-1.5 text-xs font-semibold bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 rounded-lg flex items-center gap-1 transition-colors"
                >
                  {copiedGCash ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-amber-700" />}
                  <span>{copiedGCash ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Submission Form */}
            {currentUser && (
              <form onSubmit={handleSubmitProof} className="pt-2 border-t border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-900">Submit Transaction Reference</div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('GCash / Maya Transfer')}
                    className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                      paymentMethod === 'GCash / Maya Transfer'
                        ? 'bg-black text-white border-black'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    GCash / Maya
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Bank Transfer')}
                    className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                      paymentMethod === 'Bank Transfer'
                        ? 'bg-black text-white border-black'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    BDO Bank Transfer
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Bank Reference / GCash Ref No.
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 90218492019"
                    value={refNumber}
                    onChange={(e) => setRefNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Notes / Memo (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. November monthly dues or water purchase"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition-colors border border-amber-400/40"
                >
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>{isSubmitting ? 'Submitting Reference...' : 'Submit Payment Reference'}</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
