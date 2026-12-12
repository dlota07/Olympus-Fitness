import { Droplets, ShoppingBag, CreditCard } from 'lucide-react';
import { ProductItem, GymSettings, User } from '../../types';

interface MemberShopProps {
  products: ProductItem[];
  settings: GymSettings;
  currentUser: User;
  onOpenPaymentWithItem: (item: ProductItem) => void;
}

export function MemberShop({
  products,
  settings,
  currentUser,
  onOpenPaymentWithItem,
}: MemberShopProps) {
  const consumableProducts = products.filter((p) => p.category !== 'Pass');

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-1">
            <Droplets className="w-4 h-4 text-amber-600" />
            <span className="font-display text-base tracking-wide uppercase">Olympus Hydration & Fuel Station</span>
          </div>
          <p className="text-xs text-slate-500">
            Cold mountain spring water, electrolyte drinks, protein shakes, and recovery gear. Pay in Philippine Peso (₱) via GCash, Maya, or cash at the front desk.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-amber-900 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-300 whitespace-nowrap font-bold">
          <span>Chilled in Front Desk Fridge</span>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {consumableProducts.map((prod) => {
          const effectivePrice =
            prod.discountPercent && prod.discountPercent > 0
              ? prod.price * (1 - prod.discountPercent / 100)
              : prod.price;

          return (
            <div
              key={prod.id}
              className="p-4 bg-white border border-slate-200 rounded-xl flex flex-col justify-between hover:border-amber-400 transition-colors shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5 text-[11px]">
                  <span className="text-amber-800 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200 font-mono font-bold uppercase text-[10px]">
                    {prod.category}
                  </span>
                  <span className="text-slate-500 font-mono">
                    {prod.stock > 0 ? `${prod.stock} in stock` : 'Out of stock'}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                  {prod.name}
                </h4>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                  {prod.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-base font-bold font-mono text-slate-900 tabular-nums">
                    ₱{effectivePrice.toFixed(2)}
                  </span>
                  {prod.discountPercent && prod.discountPercent > 0 ? (
                    <span className="text-[10px] text-slate-400 line-through ml-1 font-mono">
                      ₱{prod.price.toFixed(2)}
                    </span>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenPaymentWithItem(prod)}
                  disabled={prod.stock <= 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-black hover:bg-slate-800 disabled:opacity-40 text-white rounded-lg transition-colors shadow-2xs border border-amber-400/30"
                >
                  <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                  <span>Buy (₱)</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
