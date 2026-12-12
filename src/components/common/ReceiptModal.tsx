import { useRef } from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import { SaleTransaction, GymSettings } from '../../types';
import { GymStorage } from '../../services/storage';
import { OlympusLogo } from './OlympusLogo';

interface ReceiptModalProps {
  sale: SaleTransaction | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ReceiptModal({ sale, isOpen, onClose }: ReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement | null>(null);
  const settings: GymSettings = GymStorage.getSettings();

  if (!isOpen || !sale) return null;

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = new Date(sale.timestamp).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
        {/* Controls */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50">
          <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold">
            Transaction Receipt (PHP ₱)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-1.5 text-slate-500 hover:text-black rounded hover:bg-slate-200 transition-colors"
              title="Print Receipt"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-black rounded hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Paper Canvas */}
        <div ref={receiptRef} className="p-6 bg-white text-slate-900 font-sans space-y-4">
          <div className="text-center pb-3 border-b border-dashed border-slate-300">
            <OlympusLogo className="w-12 h-12 mx-auto mb-1" />
            <div className="flex items-center justify-center gap-2 text-slate-900 font-bold mb-0.5">
              <span className="tracking-wider uppercase text-base font-display font-black">{settings.gymName}</span>
            </div>
            <p className="text-xs text-slate-500">{settings.tagline}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{settings.address} · {settings.phone}</p>
          </div>

          <div className="text-xs space-y-1 py-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Receipt No:</span>
              <span className="font-mono text-slate-900 font-bold">{sale.receiptNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date & Time:</span>
              <span className="font-mono text-slate-700">{formattedDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer:</span>
              <span className="text-slate-900 font-bold">{sale.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Mode:</span>
              <span className="text-slate-900 font-semibold">{sale.paymentMethod}</span>
            </div>
          </div>

          {/* Line Items */}
          <div className="border-t border-b border-dashed border-slate-300 py-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 grid grid-cols-12 pb-2 font-semibold">
              <span className="col-span-6">Item</span>
              <span className="col-span-2 text-center">Qty</span>
              <span className="col-span-4 text-right">Total</span>
            </div>

            <div className="space-y-2">
              {sale.items.map((item, idx) => (
                <div key={idx} className="text-xs grid grid-cols-12 text-slate-800">
                  <span className="col-span-6 truncate font-medium">{item.name}</span>
                  <span className="col-span-2 text-center font-mono text-slate-500">×{item.quantity}</span>
                  <span className="col-span-4 text-right font-mono font-bold tabular-nums">
                    {settings.currencySymbol}{item.total.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{settings.currencySymbol}{sale.subtotal.toFixed(2)}</span>
            </div>
            {sale.discount > 0 && (
              <div className="flex justify-between text-xs text-emerald-700 font-semibold">
                <span>Discount / Voucher Promo</span>
                <span className="font-mono tabular-nums">-{settings.currencySymbol}{sale.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-extrabold text-slate-900 pt-1 border-t border-slate-200">
              <span>Total Paid</span>
              <span className="font-mono tabular-nums">
                {settings.currencySymbol}{sale.total.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="pt-3 text-center border-t border-dashed border-slate-300">
            <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-bold mb-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Payment Verified & Completed</span>
            </div>
            <p className="text-[11px] text-slate-500">Thank you for training with Olympus Fitness Gym! Keep striving for greatness.</p>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-white bg-black hover:bg-slate-800 rounded-lg transition-colors shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
