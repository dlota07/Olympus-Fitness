import { useState } from 'react';
import {
  Package,
  Plus,
  Search,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Edit2,
  Trash2,
  ArrowUpDown,
  Tag,
  Check,
  Percent,
} from 'lucide-react';
import { ProductItem, GymSettings } from '../../types';
import { GymStorage } from '../../services/storage';

interface InventoryManagerProps {
  products: ProductItem[];
  settings: GymSettings;
  onRefresh: () => void;
}

export function InventoryManager({ products, settings, onRefresh }: InventoryManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductItem['category']>('Hydration');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number>(2.0);
  const [costPrice, setCostPrice] = useState<number>(0.8);
  const [stock, setStock] = useState<number>(30);
  const [minStockAlert, setMinStockAlert] = useState<number>(10);
  const [unit, setUnit] = useState('bottle');
  const [barcode, setBarcode] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // Quick price adjustment modal state
  const [adjustedPrice, setAdjustedPrice] = useState<number>(0);
  const [adjustedDiscount, setAdjustedDiscount] = useState<number>(0);

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'All' ? true : p.category === selectedCategory;
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.barcode && p.barcode.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCat && matchSearch;
  });

  // Inventory stats
  const physicalItems = products.filter((p) => p.category !== 'Pass');
  const totalStockUnits = physicalItems.reduce((sum, p) => sum + p.stock, 0);
  const totalRetailValuation = physicalItems.reduce((sum, p) => sum + p.stock * p.price, 0);
  const totalCostValuation = physicalItems.reduce((sum, p) => sum + p.stock * p.costPrice, 0);
  const lowStockCount = physicalItems.filter((p) => p.stock <= p.minStockAlert).length;

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setName('');
    setCategory('Hydration');
    setDescription('');
    setPrice(2.0);
    setCostPrice(0.8);
    setStock(30);
    setMinStockAlert(10);
    setUnit('bottle');
    setBarcode('');
    setDiscountPercent(0);
    setIsProductModalOpen(true);
  };

  const handleOpenEdit = (p: ProductItem) => {
    setEditingProduct(p);
    setName(p.name);
    setCategory(p.category);
    setDescription(p.description);
    setPrice(p.price);
    setCostPrice(p.costPrice);
    setStock(p.stock);
    setMinStockAlert(p.minStockAlert);
    setUnit(p.unit);
    setBarcode(p.barcode || '');
    setDiscountPercent(p.discountPercent || 0);
    setIsProductModalOpen(true);
  };

  const handleOpenPriceAdjustment = (p: ProductItem) => {
    setEditingProduct(p);
    setAdjustedPrice(p.price);
    setAdjustedDiscount(p.discountPercent || 0);
    setIsPriceModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    GymStorage.saveProduct({
      id: editingProduct?.id,
      name: name.trim(),
      category,
      description: description.trim(),
      price: Math.max(0.01, price),
      costPrice: Math.max(0, costPrice),
      stock: Math.max(0, stock),
      minStockAlert: Math.max(0, minStockAlert),
      unit: unit.trim() || 'piece',
      barcode: barcode.trim() || `ITEM-${Date.now().toString(36).toUpperCase()}`,
      discountPercent,
    });

    setIsProductModalOpen(false);
    onRefresh();
  };

  const handleSavePriceAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    GymStorage.updateProductPriceAndDiscount(editingProduct.id, adjustedPrice, adjustedDiscount);
    setIsPriceModalOpen(false);
    onRefresh();
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm('Delete this product from catalog?')) {
      GymStorage.deleteProduct(id);
      onRefresh();
    }
  };

  const handleQuickRestock = (p: ProductItem, amount: number) => {
    GymStorage.updateProductStock(p.id, p.stock + amount);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Inventory KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Total Inventory Units</div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono mt-1">
            {totalStockUnits}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Physical goods in storage</div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Inventory Retail Value</div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono mt-1">
            {settings.currencySymbol}{totalRetailValuation.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Est. sales value at full price</div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Wholesale Cost Basis</div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono mt-1">
            {settings.currencySymbol}{totalCostValuation.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Est. margin: {settings.currencySymbol}{(totalRetailValuation - totalCostValuation).toFixed(2)}
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Low Stock Alerts</div>
          <div className="text-3xl font-extrabold text-amber-700 font-mono mt-1">
            {lowStockCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Items needing restock</div>
        </div>
      </div>

      {/* Main Inventory Table Card */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-slate-200 bg-white flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search products by name, barcode..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-black"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
              {(['All', 'Hydration', 'Nutrition', 'Gear', 'Pass'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-black text-white shadow-xs'
                      : 'text-slate-600 hover:text-black'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-black hover:bg-slate-800 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Enter New Product</span>
          </button>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-mono uppercase text-[11px]">
                <th className="py-3 px-4 font-semibold">Product Name</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold text-right">Selling Price</th>
                <th className="py-3 px-4 font-semibold text-right">Cost Price</th>
                <th className="py-3 px-4 font-semibold text-center">Stock Level</th>
                <th className="py-3 px-4 font-semibold text-center">Price / Discount Adjust</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No products found. Click &quot;Enter New Product&quot; to add.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLow = p.stock <= p.minStockAlert && p.category !== 'Pass';
                  const effectivePrice = p.discountPercent && p.discountPercent > 0
                    ? p.price * (1 - p.discountPercent / 100)
                    : p.price;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 text-sm">{p.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {p.barcode || 'NO-BARCODE'} · {p.description}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
                          {p.category}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 text-sm tabular-nums">
                        {p.discountPercent && p.discountPercent > 0 ? (
                          <div>
                            <span className="text-emerald-700">
                              {settings.currencySymbol}{effectivePrice.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-slate-400 line-through ml-1.5">
                              {settings.currencySymbol}{p.price.toFixed(2)}
                            </span>
                          </div>
                        ) : (
                          <span>{settings.currencySymbol}{p.price.toFixed(2)}</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-slate-500 tabular-nums">
                        {settings.currencySymbol}{p.costPrice.toFixed(2)}
                      </td>

                      <td className="py-3 px-4 text-center">
                        {p.category === 'Pass' ? (
                          <span className="text-slate-400 font-mono">Infinite</span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <span
                              className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                                isLow
                                  ? 'bg-red-50 text-red-700 border border-red-200'
                                  : 'bg-slate-100 text-slate-800'
                              }`}
                            >
                              {p.stock} {p.unit}s
                            </span>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => handleQuickRestock(p, 12)}
                                className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-[10px]"
                                title="Add 12 units"
                              >
                                +12
                              </button>
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleOpenPriceAdjustment(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors"
                        >
                          <Tag className="w-3 h-3 text-slate-600" />
                          <span>Set Price/Promo</span>
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-100"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enter/Edit Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-slate-900 text-base">
              {editingProduct ? 'Edit Product Item' : 'Enter New Inventory Product'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pure Alkaline Water 1000ml"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                  >
                    <option value="Hydration">Hydration & Water</option>
                    <option value="Nutrition">Nutrition & Shakes</option>
                    <option value="Gear">Athletic Gear</option>
                    <option value="Pass">Pass / Day Access</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Unit of Measure</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="bottle, bar, piece"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Selling Price ($)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.05"
                    required
                    value={price}
                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Wholesale Cost ($)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    required
                    value={costPrice}
                    onChange={(e) => setCostPrice(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Initial Stock Units</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Low Stock Alert Threshold</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={minStockAlert}
                    onChange={(e) => setMinStockAlert(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Barcode / SKU</label>
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="e.g. WATER-1L"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Discount Promo (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(parseInt(e.target.value) || 0)}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Chilled alkaline hydration bottle"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-black hover:bg-slate-800 text-white font-bold rounded-lg shadow-xs"
                >
                  {editingProduct ? 'Save Product Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Price Adjustment Modal */}
      {isPriceModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-xl p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Set Price Adjustment & Discount</h3>
            <p className="text-xs text-slate-500">
              Adjust price for <strong className="text-slate-900">{editingProduct.name}</strong>
            </p>

            <form onSubmit={handleSavePriceAdjustment} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Standard Price ($)</label>
                <input
                  type="number"
                  step="0.05"
                  min="0.05"
                  required
                  value={adjustedPrice}
                  onChange={(e) => setAdjustedPrice(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Special Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={adjustedDiscount}
                  onChange={(e) => setAdjustedDiscount(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                />
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600 flex justify-between">
                <span>Effective Customer Price:</span>
                <span className="font-mono font-bold text-slate-900">
                  {settings.currencySymbol}{(adjustedPrice * (1 - adjustedDiscount / 100)).toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsPriceModalOpen(false)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-black hover:bg-slate-800 text-white font-bold rounded-lg shadow-xs"
                >
                  Apply Price Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
