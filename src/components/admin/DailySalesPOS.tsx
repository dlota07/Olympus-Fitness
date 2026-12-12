import { useState } from 'react';
import {
  ShoppingBag,
  Droplets,
  Zap,
  Package,
  Plus,
  Minus,
  Trash2,
  Receipt,
  CheckCircle2,
  Search,
  DollarSign,
  QrCode,
  Tag,
  CreditCard,
  Percent,
} from 'lucide-react';
import { ProductItem, SaleTransaction, User, GymSettings, CartItem } from '../../types';
import { GymStorage, getTodayDateString } from '../../services/storage';

interface DailySalesPOSProps {
  products: ProductItem[];
  sales: SaleTransaction[];
  users: User[];
  settings: GymSettings;
  onRefresh: () => void;
  onShowReceipt: (sale: SaleTransaction) => void;
}

export function DailySalesPOS({
  products,
  sales,
  users,
  settings,
  onRefresh,
  onShowReceipt,
}: DailySalesPOSProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [productSearch, setProductSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerType, setCustomerType] = useState<'member' | 'walkin'>('member');
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [walkInName, setWalkInName] = useState<string>('Walk-in Customer');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'GCash / Maya Transfer' | 'Bank Transfer' | 'Card'>('Cash');
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [usePoints, setUsePoints] = useState(false);

  // Today's sales calculations
  const today = getTodayDateString();
  const todaySales = sales.filter((s) => s.date === today);
  const totalSalesRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);

  // Breakdown by product categories
  let waterSalesTotal = 0;
  let nutritionSalesTotal = 0;
  let cashTotal = 0;
  let transferTotal = 0;

  todaySales.forEach((s) => {
    if (s.paymentMethod === 'Cash') cashTotal += s.total;
    if (s.paymentMethod === 'GCash / Maya Transfer' || s.paymentMethod === 'Bank Transfer' || (s.paymentMethod as string) === 'QR Code') transferTotal += s.total;

    s.items.forEach((it) => {
      if (it.name.toLowerCase().includes('water') || it.name.toLowerCase().includes('drink')) {
        waterSalesTotal += it.total;
      } else if (it.name.toLowerCase().includes('shake') || it.name.toLowerCase().includes('bar') || it.name.toLowerCase().includes('pre-workout')) {
        nutritionSalesTotal += it.total;
      }
    });
  });

  // Filter products
  const filteredProducts = products.filter((prod) => {
    const matchCat = selectedCategory === 'All' ? true : prod.category === selectedCategory;
    const matchSearch = prod.name.toLowerCase().includes(productSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (product: ProductItem) => {
    const effectivePrice = product.discountPercent && product.discountPercent > 0
      ? product.price * (1 - product.discountPercent / 100)
      : product.price;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: effectivePrice,
          quantity: 1,
          unit: product.unit,
        },
      ];
    });
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const selectedMember = users.find((u) => u.id === selectedMemberId);
  const memberPoints = selectedMember?.loyaltyPoints || 0;

  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Apply discount code or points
  let discountAmount = appliedDiscount;
  let pointsUsed = 0;
  if (usePoints && memberPoints >= 50) {
    // 50 points = $2.50 discount
    pointsUsed = Math.min(memberPoints, 100);
    discountAmount += pointsUsed * 0.05;
  }
  const cartTotal = Math.max(0, cartSubtotal - discountAmount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = discountCode.trim().toUpperCase();
    const reward = GymStorage.getRewards().find((r) => r.code === clean && r.active);
    if (reward) {
      if (reward.discountType === 'percentage') {
        setAppliedDiscount(cartSubtotal * (reward.discountValue / 100));
      } else {
        setAppliedDiscount(reward.discountValue);
      }
    } else {
      alert('Invalid or inactive discount voucher code.');
    }
  };

  const handleCheckoutSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    let custName = walkInName.trim() || 'Walk-in Customer';
    let custId: string | undefined = undefined;

    if (customerType === 'member' && selectedMember) {
      custName = selectedMember.fullName;
      custId = selectedMember.id;
    }

    const newSale = GymStorage.recordSale({
      customerId: custId,
      customerName: custName,
      items: cart.map((c) => ({
        productId: c.productId,
        name: c.name,
        quantity: c.quantity,
        unitPrice: c.price,
        total: c.price * c.quantity,
      })),
      subtotal: cartSubtotal,
      discount: discountAmount,
      discountCode: discountCode.trim().toUpperCase() || undefined,
      total: cartTotal,
      pointsUsed,
      paymentMethod,
      staffName: 'Coach Marcus Cole',
    });

    setCart([]);
    setDiscountCode('');
    setAppliedDiscount(0);
    setUsePoints(false);
    onRefresh();
    onShowReceipt(newSale);
  };

  return (
    <div className="space-y-6">
      {/* Daily Sales KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Today&apos;s Total Sales Revenue</span>
            <DollarSign className="w-4 h-4 text-slate-700" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              {settings.currencySymbol}{totalSalesRevenue.toFixed(2)}
            </span>
            <span className="text-xs text-slate-500">({todaySales.length} txns)</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Water & Hydration Sales</span>
            <Droplets className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              {settings.currencySymbol}{waterSalesTotal.toFixed(2)}
            </span>
            <span className="text-xs text-slate-500">spring & alkaline</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Nutrition & Protein Sales</span>
            <Zap className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              {settings.currencySymbol}{nutritionSalesTotal.toFixed(2)}
            </span>
            <span className="text-xs text-slate-500">shakes & snacks</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Payment Channels</span>
            <CreditCard className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline justify-between text-xs font-mono">
            <div>
              <span className="text-slate-400">GCash/Bank: </span>
              <span className="font-bold text-slate-900 tabular-nums">
                ₱{transferTotal.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Cash: </span>
              <span className="font-bold text-slate-900 tabular-nums">
                ₱{cashTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* POS Arena: Products on Left, Quick Cart & Checkout on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Product Selection Grid (7-8 cols) */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search water, protein shake, bar..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-black"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto text-xs">
              {(['All', 'Hydration', 'Nutrition', 'Gear', 'Pass'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-black text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredProducts.map((prod) => {
              const isLow = prod.stock <= prod.minStockAlert && prod.category !== 'Pass';
              const effectivePrice = prod.discountPercent && prod.discountPercent > 0
                ? prod.price * (1 - prod.discountPercent / 100)
                : prod.price;

              return (
                <div
                  key={prod.id}
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between hover:border-slate-300 transition-colors text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] uppercase font-mono font-bold text-slate-500">
                        {prod.category}
                      </span>
                      {prod.category !== 'Pass' && (
                        <span
                          className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            isLow
                              ? 'bg-red-100 text-red-800'
                              : 'bg-white text-slate-700 border border-slate-200'
                          }`}
                        >
                          {prod.stock} left
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-slate-900 text-xs leading-snug line-clamp-2 min-h-[32px]">
                      {prod.name}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                      {prod.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-sm font-bold font-mono text-slate-900 tabular-nums">
                        {settings.currencySymbol}{effectivePrice.toFixed(2)}
                      </span>
                      {prod.discountPercent && prod.discountPercent > 0 ? (
                        <span className="text-[10px] text-slate-400 line-through ml-1 font-mono">
                          {settings.currencySymbol}{prod.price.toFixed(2)}
                        </span>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(prod)}
                      disabled={prod.category !== 'Pass' && prod.stock <= 0}
                      className="px-2.5 py-1 text-xs font-bold bg-black hover:bg-slate-800 disabled:opacity-40 text-white rounded transition-colors shadow-2xs"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: POS Register Cart & Checkout (4-5 cols) */}
        <div className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-slate-900" />
              <h3 className="font-bold text-slate-900 text-sm">POS Sales Checkout</h3>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs text-red-600 hover:underline flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Customer Selection */}
          <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCustomerType('member')}
                className={`py-1.5 px-3 rounded-lg border text-center font-semibold transition-colors ${
                  customerType === 'member'
                    ? 'border-black bg-black text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                Gym Member
              </button>
              <button
                type="button"
                onClick={() => setCustomerType('walkin')}
                className={`py-1.5 px-3 rounded-lg border text-center font-semibold transition-colors ${
                  customerType === 'walkin'
                    ? 'border-black bg-black text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                Walk-In Guest
              </button>
            </div>

            {customerType === 'member' ? (
              <div>
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-black"
                >
                  <option value="">-- Choose Member from Directory --</option>
                  {users
                    .filter((u) => u.role === 'member')
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} ({u.loyaltyPoints || 0} pts - {u.membershipType})
                      </option>
                    ))}
                </select>

                {selectedMember && selectedMember.loyaltyPoints > 0 && (
                  <label className="flex items-center gap-2 mt-2 cursor-pointer bg-slate-50 p-2 rounded border border-slate-200">
                    <input
                      type="checkbox"
                      checked={usePoints}
                      onChange={(e) => setUsePoints(e.target.checked)}
                      className="accent-black"
                    />
                    <span className="text-slate-700 text-[11px]">
                      Redeem <strong>{Math.min(selectedMember.loyaltyPoints, 100)} pts</strong> for discount
                    </span>
                  </label>
                )}
              </div>
            ) : (
              <input
                type="text"
                placeholder="Walk-in Guest Name"
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-black"
              />
            )}
          </div>

          {/* Cart Items */}
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-xs">
                Cart is empty. Click &quot;+ Add&quot; on products to begin.
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.productId}
                  className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs"
                >
                  <div className="max-w-[140px]">
                    <div className="font-bold text-slate-900 truncate">{item.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {settings.currencySymbol}{item.price.toFixed(2)} / {item.unit}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-white rounded border border-slate-300 px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.productId, -1)}
                        className="text-slate-500 hover:text-slate-900"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-slate-900 px-1 text-xs">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.productId, 1)}
                        className="text-slate-500 hover:text-slate-900"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="w-14 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {settings.currencySymbol}{(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Coupon Code Input */}
          <form onSubmit={handleApplyCoupon} className="flex gap-2 text-xs">
            <input
              type="text"
              placeholder="Voucher code (e.g. OLYMPUS5OFF)"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
              className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-900 font-mono text-xs uppercase"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded font-bold"
            >
              Apply
            </button>
          </form>

          {/* Payment Method */}
          <div className="space-y-1 text-xs">
            <label className="block text-slate-700 font-bold">Payment Mode (PHP ₱)</label>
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

          {/* Calculation summary & Checkout */}
          <div className="pt-2 border-t border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal:</span>
              <span className="font-mono tabular-nums">{settings.currencySymbol}{cartSubtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount / Promo:</span>
                <span className="font-mono tabular-nums">-{settings.currencySymbol}{discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-base font-extrabold text-slate-900 pt-1 border-t border-slate-200">
              <span>Total Due</span>
              <span className="font-mono tabular-nums">{settings.currencySymbol}{cartTotal.toFixed(2)}</span>
            </div>

            <button
              type="button"
              onClick={handleCheckoutSale}
              disabled={cart.length === 0}
              className="w-full py-2.5 bg-black hover:bg-slate-800 disabled:opacity-40 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs mt-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Sale & Issue Receipt</span>
            </button>
          </div>
        </div>
      </div>

      {/* Today's Sales Receipts History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Today&apos;s Sales Receipts & Ledger</h3>
          <span className="text-xs font-mono text-slate-500">{todaySales.length} Transactions</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-mono uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Receipt #</th>
                <th className="py-3 px-4 font-semibold">Time</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Items Sold</th>
                <th className="py-3 px-4 font-semibold">Method</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
                <th className="py-3 px-4 font-semibold text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {todaySales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No sales completed today yet.
                  </td>
                </tr>
              ) : (
                todaySales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{sale.receiptNumber}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">
                      {new Date(sale.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{sale.customerName}</td>
                    <td className="py-3 px-4 text-slate-500">
                      {sale.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{sale.paymentMethod}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {settings.currencySymbol}{sale.total.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onShowReceipt(sale)}
                        className="px-2.5 py-1 text-xs font-semibold rounded bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200"
                      >
                        Receipt
                      </button>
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
