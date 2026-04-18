'use client'

import { useState, useMemo, useEffect } from 'react'
import { useCartStore } from '@/store/useCartStore'
import { useLanguageStore } from '@/store/useLanguageStore'
import { useBranchStore } from '@/store/useBranchStore'
import { useShiftStore } from '@/store/useShiftStore'
import { translations } from '@/lib/translations'
import { Search, ShoppingCart, Trash2, Plus, Minus, Banknote, LogOut, PackageSearch, Tag, Receipt, QrCode, X, Printer, CheckCircle2, Globe, MapPin, Ticket, Calculator, Clock, Menu, Settings } from 'lucide-react'
import CustomDropdown from '@/components/CustomDropdown'
import { useErrorStore } from '@/store/useErrorStore'
import { createOrder } from '@/modules/pos/application/posActions'
import { findCustomerByPhone } from '@/modules/customers/application/customerActions'
import { openShift, closeShift } from '@/modules/shifts/application/shiftActions'
import { db } from '@/lib/posDb'
import OfflineStatus from '@/components/OfflineStatus'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function PosTerminal({ products, categories, branches, discounts, activeShift, logoutAction, userRole = 'cashier' }: { products: any[], categories: any[], branches: any[], discounts: any[], activeShift: any, logoutAction: () => Promise<void>, userRole?: string }) {
  const router = useRouter()
  
  // Hydration fix for Zustand persist
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const { language, toggleLanguage } = useLanguageStore()
  const { selectedBranchId, setSelectedBranchId } = useBranchStore()
  const showError = useErrorStore(s => s.showError)
  
  // Set default branch if none selected
  useEffect(() => {
    if (mounted && !selectedBranchId && branches.length > 0) {
      setSelectedBranchId(branches[0].id)
    }
  }, [mounted, branches, selectedBranchId])

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [discountCode, setDiscountCode] = useState('')
  const [memberPhone, setMemberPhone] = useState('')
  const [showCloseModal, setShowCloseModal] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'cash'|'qr'>('cash')

  // Modals state
  const [showQRModal, setShowQRModal] = useState(false)
  const [completedOrder, setCompletedOrder] = useState<any>(null)
  const [openingCash, setOpeningCash] = useState('')
  const [closingCash, setClosingCash] = useState('')
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [showStockModal, setShowStockModal] = useState(false)
  const [stockModalContent, setStockModalContent] = useState({ name: '', stock: 0 })

  const [activeTab, setActiveTab] = useState<'products' | 'cart'>('products')
  const { cartItems, total, subtotal, totalItems, discount, discountAmount, customer, addToCart, updateQuantity, removeFromCart, clearCart, applyDiscount, setCustomer } = useCartStore()
  const { currentShift, setCurrentShift } = useShiftStore()

  // New functions for stock check
  const handleAddToCart = (product: any) => {
    const existingInCart = cartItems.find(item => item.product_id === product.id)
    const currentQty = existingInCart ? existingInCart.quantity : 0
    
    if (currentQty + 1 > product.stock) {
      setStockModalContent({ name: product.name, stock: product.stock })
      setShowStockModal(true)
      return
    }
    
    addToCart({ id: product.id, name: product.name, price: Number(product.price) })
  }

  const handleUpdateQuantity = (product_id: string, newQty: number) => {
    const product = products.find(p => p.id === product_id)
    if (!product) {
      console.error("Product not found for ID:", product_id);
      return;
    }
    if (newQty <= 0) {
      removeFromCart(product_id);
      return;
    }
    if (newQty > product.stock) {
      setStockModalContent({ name: product.name, stock: product.stock })
      setShowStockModal(true)
      return
    }
    updateQuantity(product_id, newQty)
  }

  // Sync active shift from server on mount
  useEffect(() => {
    if (activeShift) {
      setCurrentShift({ id: activeShift.id, branch_id: activeShift.branch_id, opening_cash: activeShift.opening_cash })
    } else {
      setCurrentShift(null)
    }
  }, [activeShift, setCurrentShift])

  // Offline Sync
  useEffect(() => {
    const syncOrders = async () => {
      if (!navigator.onLine) return;
      const pending = await db.orders.where('status').equals('pending').toArray();
      for (const order of pending) {
        try {
          await createOrder(order.total_amount, order.payment_method, order.items, order.branch_id, order.discount_id, order.discount_amount, order.customer_id, order.shift_id);
          await db.orders.update(order.id!, { status: 'synced' });
        } catch (e) {
          console.error('Offline sync failed', e);
        }
      }
    };

    window.addEventListener('online', syncOrders);
    syncOrders();
    return () => window.removeEventListener('online', syncOrders);
  }, []);

  // Translations
  const t = mounted ? translations[language].pos : translations.en.pos
  const r = mounted ? translations[language].receipt : translations.en.receipt
  const q = mounted ? translations[language].qr : translations.en.qr

  const categoryOptions = useMemo(() => {
    return [
      { value: 'all', label: t.all, icon: <Tag size={16} /> },
      ...categories.map(cat => ({ value: cat.id, label: cat.name, icon: <Tag size={16} /> }))
    ]
  }, [categories, t.all])

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.barcode && p.barcode.includes(searchQuery));
      const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
      const matchesBranch = selectedBranchId ? p.branch_id === selectedBranchId : true;
      return matchesSearch && matchesCategory && matchesBranch;
    })
  }, [products, searchQuery, selectedCategory, selectedBranchId])

  const processPayment = async () => {
    if (cartItems.length === 0 || !selectedBranchId) return
    setIsProcessing(true)
    try {
      const items = cartItems.map(i => ({ product_id: i.product_id, quantity: i.quantity, price: i.price, name: i.name, subtotal: i.subtotal }))
      
      let orderId = `offline-${Date.now()}`;
      if (navigator.onLine) {
        const result = await createOrder(total, paymentMethod, items, selectedBranchId, discount?.id, discountAmount, customer?.id, currentShift?.id)
        orderId = result.orderId;
      } else {
        await db.orders.add({
          total_amount: total,
          payment_method: paymentMethod,
          items,
          branch_id: selectedBranchId!,
          discount_id: discount?.id,
          discount_amount: discountAmount,
          customer_id: customer?.id,
          shift_id: currentShift?.id,
          status: 'pending',
          created_at: new Date().toISOString()
        });
      }
      
      // Save order for receipt
      setCompletedOrder({
        id: orderId,
        items: [...items],
        total: total,
        subtotal: subtotal,
        discountAmount: discountAmount,
        earnedPoints: Math.floor(total),
        newTotalPoints: (customer?.points || 0) + Math.floor(total),
        customerName: customer?.name,
        method: paymentMethod,
        date: new Date().toLocaleString()
      })
      
      clearCart()
      setDiscountCode('')
      setMemberPhone('')
      setShowQRModal(false)
      router.refresh()
    } catch (e) {
      showError('Checkout failed', 'Payment Error')
      console.error(e)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleApplyDiscount = () => {
    const d = discounts.find(d => d.code.toLowerCase() === discountCode.toLowerCase());
    if (d) {
      applyDiscount({ id: d.id, name: d.name, type: d.type, value: Number(d.value) });
    } else {
      showError(t.invalidCode, 'Discount Error');
    }
  }

  const handleMemberSearch = async () => {
    if (!memberPhone) return;
    try {
      const c = await findCustomerByPhone(memberPhone);
      if (c) {
        setCustomer({ id: c.id, name: c.name, phone: c.phone, points: c.points });
      } else {
        showError('Member not found', 'Search Error');
      }
    } catch (e) {
      console.error(e);
    }
  }

  const handleOpenShift = async () => {
    if (!openingCash) {
      showError('Please enter opening cash amount', 'Validation');
      return;
    }
    if (!selectedBranchId) {
      showError('No branch selected. Please reload the page or select a branch in the header.', 'Validation');
      return;
    }
    
    setIsProcessing(true);
    try {
      console.log('Opening shift for branch:', selectedBranchId, 'with cash:', openingCash);
      const s = await openShift(selectedBranchId, Number(openingCash));
      setCurrentShift({ id: s.id, branch_id: s.branch_id, opening_cash: s.opening_cash });
      setOpeningCash('');
      router.refresh();
    } catch (e: any) {
      console.error('Failed to open shift:', e);
      showError('Failed to open shift: ' + (e?.message || 'Unknown error'), 'Shift Error');
    } finally {
      setIsProcessing(false);
    }
  }

  const handleCloseShift = async () => {
    if (!currentShift || !closingCash) return;
    try {
      await closeShift(currentShift.id, Number(closingCash));
      setCurrentShift(null);
      setClosingCash('');
      router.refresh();
    } catch (e) {
      showError('Failed to close shift', 'Shift Error');
    }
  }

  const handleCheckoutClick = () => {
    if (paymentMethod === 'qr') {
      setShowQRModal(true)
    } else {
      processPayment()
    }
  }

  // Auto-print receipt when order is completed
  useEffect(() => {
    if (completedOrder) {
      // Small delay to allow CSS animations and modal rendering to finish
      const timer = setTimeout(() => {
        window.print()
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [completedOrder])

  if (!mounted) return <div className="h-screen bg-slate-50"></div>

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Stock Error Modal */}
      {showStockModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in transition-all">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 text-center text-slate-800">
              <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <PackageSearch size={40} className="text-amber-500" />
              </div>
              <h2 className="text-2xl font-black mb-2">Out of Stock</h2>
              <p className="text-slate-500 font-medium leading-relaxed">
                Sorry, you cannot add more <span className="text-indigo-600 font-bold">{stockModalContent.name}</span>. 
                We only have <span className="text-amber-600 font-bold">{stockModalContent.stock}</span> units available.
              </p>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 px-8">
              <button 
                onClick={() => setShowStockModal(false)}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl text-lg font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-95"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
      {/* LEFT PANEL - PRODUCTS */}
      <div className={`flex-1 flex flex-col h-full overflow-hidden print-hidden ${!currentShift ? 'blur-[2px] pointer-events-none' : ''} ${activeTab === 'cart' ? 'hidden lg:flex' : 'flex'}`}>
        {/* Header */}
        <header className="bg-white border-b border-slate-200 p-3 lg:p-4 flex flex-col lg:flex-row lg:items-center justify-between z-10 shadow-sm print-hidden gap-3">
          <div className="flex items-center justify-between w-full lg:w-auto">
            <h1 className="text-xl lg:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight whitespace-nowrap">Cloud POS</h1>
            
            <div className="flex items-center gap-2 lg:hidden">
              <OfflineStatus />
              <button 
                onClick={() => setShowMobileMenu(true)}
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <Menu size={24} />
              </button>
            </div>
          </div>

          <div className="flex flex-1 items-center gap-3 w-full">
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-slate-400" />
              </div>
              <input 
                type="text" 
                placeholder={t.searchPlaceholder} 
                className="w-full pl-10 pr-4 py-2 lg:py-2.5 bg-slate-100 border-none rounded-xl lg:rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="hidden lg:flex items-center gap-3 ml-auto">
              <OfflineStatus />
              <div className="h-8 w-[1px] bg-slate-200 mx-1"></div>
              <div className={`relative ${currentShift ? 'opacity-60 pointer-events-none' : ''}`} title={currentShift ? 'ปิดกะก่อนเปลี่ยนสาขา / Close shift to change branch' : ''}>
                <CustomDropdown
                  options={branches.map(b => ({ value: b.id, label: b.name, icon: <MapPin size={14} /> }))}
                  value={selectedBranchId}
                  onChange={setSelectedBranchId}
                  icon={<MapPin size={16} />}
                  size="sm"
                  variant="filled"
                />
                {currentShift && <span className="absolute -top-1 -right-1 text-[10px] font-bold text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded-full border border-amber-200 z-10">🔒</span>}
              </div>
              {currentShift && (
                <button 
                  onClick={() => setShowCloseModal(true)}
                  className="px-3 py-2 flex items-center gap-1.5 text-sm font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl hover:bg-red-100 transition-colors whitespace-nowrap flex-shrink-0"
                  title={t.closeShift}
                >
                  <Clock size={16} />
                  <span>{t.closeShift}</span>
                </button>
              )}
              <button 
                onClick={toggleLanguage}
                className="px-3 py-2 flex items-center gap-1.5 text-sm font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-xl hover:bg-indigo-100 transition-colors"
              >
                <Globe size={16} />
                {t.switchLang}
              </button>
              {userRole === 'admin' && (
                <Link href="/categories" className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors whitespace-nowrap">
                  {t.admin}
                </Link>
              )}
              <form action={logoutAction}>
                <button className="p-2.5 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors" title={t.logout}>
                  <LogOut size={20} />
                </button>
              </form>
            </div>
          </div>
        </header>

        {/* Categories Section */}
        <div className="bg-white border-b border-slate-100 p-3 print-hidden shadow-sm">
          {/* Mobile Dropdown */}
          <div className="lg:hidden">
            <CustomDropdown
              options={categoryOptions}
              value={selectedCategory === null ? 'all' : selectedCategory}
              onChange={(val) => setSelectedCategory(val === 'all' ? null : val)}
              searchable={categories.length > 5}
              placeholder={t.all}
              variant="filled"
              icon={<Tag size={18} />}
            />
          </div>

          {/* Desktop Chips */}
          <div className="hidden lg:flex overflow-x-auto gap-2 hide-scrollbar">
            <button 
              onClick={() => setSelectedCategory(null)}
              className={`whitespace-nowrap px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${selectedCategory === null ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
            >
              {t.all}
            </button>
            {categories.map(cat => (
              <button 
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`whitespace-nowrap px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${selectedCategory === cat.id ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
              >
                <Tag size={14} className={selectedCategory === cat.id ? 'text-indigo-200' : 'text-slate-400'} />
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50/50 print-hidden">
          {filteredProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 animate-in fade-in zoom-in-95 duration-300">
              <PackageSearch size={64} className="mb-4 text-slate-300 opacity-50" />
              <p className="text-lg font-medium text-slate-500">{t.noProducts}</p>
              <p className="text-sm">{t.adjustSearch}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredProducts.map(product => {
                const isLowStock = product.stock > 0 && product.stock <= 5;
                return (
                <button
                  key={product.id}
                  onClick={() => handleAddToCart(product)}
                  disabled={product.stock <= 0}
                  className={`relative flex flex-col h-40 bg-white rounded-2xl p-4 text-left border shadow-sm transition-all duration-200 group ${product.stock <= 0 ? 'opacity-50 cursor-not-allowed grayscale border-slate-100' : isLowStock ? 'border-amber-200 hover:shadow-lg hover:border-amber-400 hover:-translate-y-1 active:translate-y-0' : 'border-slate-100 hover:shadow-lg hover:border-indigo-300 hover:-translate-y-1 active:translate-y-0 active:scale-95'}`}
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-800 line-clamp-2 leading-snug group-hover:text-indigo-700 transition-colors">{product.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 font-medium">{product.categories?.name || '-'}</p>
                  </div>
                  <div className="flex justify-between items-end mt-2">
                    <span className="text-lg font-bold text-slate-800">${Number(product.price).toFixed(2)}</span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${product.stock > 10 ? 'bg-slate-100 text-slate-500' : product.stock > 0 ? 'bg-amber-100 text-amber-600 animate-pulse' : 'bg-red-100 text-red-600'}`}>
                      {product.stock}
                    </span>
                  </div>
                  
                  <div className={`absolute inset-x-0 bottom-0 h-1.5 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left rounded-b-2xl ${isLowStock ? 'bg-amber-400' : 'bg-gradient-to-r from-indigo-500 to-purple-500'}`}></div>
                </button>
              )})}
            </div>
          )}
        </div>

        {/* MOBILE VIEW CART BAR */}
        {activeTab === 'products' && cartItems.length > 0 && (
          <div className="lg:hidden p-4 bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] z-30 animate-in slide-in-from-bottom-full duration-300">
            <button 
              onClick={() => setActiveTab('cart')}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl flex items-center justify-between px-6 font-bold shadow-lg shadow-indigo-100"
            >
              <div className="flex items-center gap-2">
                <ShoppingCart size={20} />
                  <span className="text-xs opacity-80 uppercase tracking-tight">
                    {t.currentOrder} ({totalItems})
                  </span>
              </div>
              <span className="text-xl">${total.toFixed(2)}</span>
            </button>
          </div>
        )}
      </div>

      {/* RIGHT PANEL - CART */}
      <div className={`w-full lg:w-[400px] xl:w-[450px] bg-white border-l border-slate-200 flex flex-col h-full shadow-2xl z-20 print-hidden ${!currentShift ? 'blur-[2px] pointer-events-none' : ''} ${activeTab === 'products' ? 'hidden lg:flex' : 'flex'}`}>
        <div className="p-5 flex justify-between items-center bg-gradient-to-b from-slate-50 to-white">
          <div className="flex items-center gap-3 text-slate-800">
            <button 
              onClick={() => setActiveTab('products')}
              className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-slate-600 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
            <div className="p-2.5 bg-indigo-100 rounded-xl text-indigo-600">
              <ShoppingCart size={22} />
            </div>
            <h2 className="text-xl font-bold tracking-tight">{t.currentOrder}</h2>
          </div>
          <span className="bg-indigo-100 text-indigo-700 py-1.5 px-3 rounded-full text-sm font-bold shadow-sm">
            {totalItems} {totalItems === 1 ? t.item : t.items}
          </span>
        </div>

        {/* Member Search */}
        <div className="px-5 py-3 border-b border-slate-100 bg-white">
          {!customer ? (
            <div className="flex gap-2">
              <input 
                type="text" 
                value={memberPhone}
                onChange={e => setMemberPhone(e.target.value)}
                placeholder={t.memberSearch}
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                onKeyDown={e => e.key === 'Enter' && handleMemberSearch()}
              />
              <button 
                onClick={handleMemberSearch}
                className="px-3 py-2 bg-indigo-100 text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-200 transition-colors"
              >
                Search
              </button>
            </div>
          ) : (
            <div className="flex justify-between items-center bg-indigo-50 text-indigo-700 px-4 py-2.5 rounded-xl border border-indigo-100 animate-in fade-in slide-in-from-top-1">
              <div className="flex flex-col">
                <span className="text-xs font-bold uppercase opacity-60 tracking-wider">Member</span>
                <span className="font-bold flex items-center gap-1.5">{customer.name} <span className="text-[10px] bg-indigo-200 px-1.5 py-0.5 rounded text-indigo-700">{customer.points} {t.points}</span></span>
              </div>
              <button onClick={() => { setCustomer(null); setMemberPhone(''); }} className="p-1 hover:bg-indigo-200 rounded-full transition-colors text-indigo-400 hover:text-indigo-600">
                <X size={18} />
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-slate-50/30">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-70">
              <ShoppingCart size={48} className="mb-4 text-slate-200" />
              <p className="font-medium">{t.emptyCartText1}</p>
              <p className="text-sm mt-1">{t.emptyCartText2}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cartItems.map(item => (
                <div key={item.product_id} className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col gap-3 shadow-sm hover:shadow transition-all group animate-in fade-in slide-in-from-left-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-slate-800 leading-tight pr-2">{item.name}</h4>
                    <span className="font-black text-slate-800 text-lg">${item.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-slate-500 font-semibold">${item.price.toFixed(2)} / ea</span>
                    <div className="flex items-center bg-slate-100 rounded-xl p-1 shadow-inner">
                      <button 
                        onClick={() => handleUpdateQuantity(item.product_id, item.quantity - 1)}
                        className="p-1.5 text-slate-600 hover:bg-white hover:text-indigo-600 hover:shadow-sm rounded-lg transition-all"
                      >
                        <Minus size={16} strokeWidth={3} />
                      </button>
                      <span className="w-8 text-center font-bold text-slate-800">{item.quantity}</span>
                      <button 
                        onClick={() => handleUpdateQuantity(item.product_id, item.quantity + 1)}
                        className="p-1.5 text-slate-600 hover:bg-white hover:text-indigo-600 hover:shadow-sm rounded-lg transition-all"
                      >
                        <Plus size={16} strokeWidth={3} />
                      </button>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.product_id)}
                    className="absolute top-2 -left-2 opacity-0 group-hover:opacity-100 bg-red-500 text-white p-1.5 rounded-full shadow-md transition-all hover:bg-red-600 hover:scale-110 -translate-x-1/2"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white px-5 pt-4 pb-6 shadow-[0_-15px_30px_rgba(0,0,0,0.03)] z-10 border-t border-slate-100">
          <div className="mb-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Ticket size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  value={discountCode}
                  onChange={e => setDiscountCode(e.target.value)}
                  placeholder={t.discountCode}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              <button 
                onClick={handleApplyDiscount}
                className="px-4 py-2 bg-slate-800 text-white rounded-xl text-sm font-bold hover:bg-slate-700 transition-colors"
              >
                Apply
              </button>
            </div>
            {discount && (
              <div className="mt-2 flex justify-between items-center bg-green-50 text-green-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-green-100 animate-in fade-in slide-in-from-top-1">
                <span className="flex items-center gap-1"><Ticket size={12} /> {discount.name} ({discount.type === 'percent' ? `${discount.value}%` : `$${discount.value}`})</span>
                <button onClick={() => { applyDiscount(null); setDiscountCode(''); }} className="hover:text-red-500">
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
          
          <div className="flex justify-between items-center mb-2 text-slate-500 text-sm font-semibold px-2">
            <span>{t.subtotal}</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between items-center mb-2 text-green-600 text-sm font-bold px-2">
              <span>{t.discount}</span>
              <span>-${discountAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between items-center mb-6 px-2 py-4 border-y border-slate-100 border-dashed">
            <span className="text-xl font-bold text-slate-800">{t.total}</span>
            <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight">${total.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <button 
              onClick={() => setPaymentMethod('cash')}
              className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border-2 transition-all ${paymentMethod === 'cash' ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm' : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200 hover:bg-slate-50'}`}
            >
              <Banknote size={20} />
              <span className="font-bold">{t.cash}</span>
            </button>
            <button 
              onClick={() => setPaymentMethod('qr')}
              className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border-2 transition-all ${paymentMethod === 'qr' ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm' : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200 hover:bg-slate-50'}`}
            >
              <QrCode size={20} />
              <span className="font-bold">{t.qrPay}</span>
            </button>
          </div>

          <button 
            onClick={handleCheckoutClick}
            disabled={cartItems.length === 0 || isProcessing}
            className={`w-full py-4.5 rounded-xl flex items-center justify-center gap-2 text-xl font-bold transition-all shadow-xl ${cartItems.length === 0 ? 'bg-slate-100 text-slate-400 shadow-none' : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 transform hover:-translate-y-1 active:translate-y-0 active:scale-[0.98]'}`}
          >
            {isProcessing ? (
              <span className="animate-pulse">{t.processing}</span>
            ) : paymentMethod === 'qr' ? (
              <>{t.showQrCode} &middot; ${total.toFixed(2)}</>
            ) : (
              `${t.charge} $${total.toFixed(2)}`
            )}
          </button>
          
          {cartItems.length > 0 && (
            <button 
              onClick={clearCart}
              disabled={isProcessing}
              className="w-full mt-4 py-2 text-sm font-bold text-slate-400 hover:text-red-500 transition-colors"
            >
              {t.clearCart}
            </button>
          )}
        </div>
      </div>

      {/* QR Code Modal for Payment */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 print-hidden">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl flex flex-col items-center animate-in zoom-in-95 duration-200">
            <button onClick={() => setShowQRModal(false)} className="self-end p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors mb-2">
              <X size={20} />
            </button>
            
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-4">
              <QrCode size={32} />
            </div>
            
            <h3 className="text-2xl font-bold text-slate-800 text-center">{q.title}</h3>
            <p className="text-slate-500 text-center mt-2 mb-6">{q.subtitle}</p>
            
            {/* Mock QR Code Pattern */}
            <div className="w-48 h-48 bg-slate-100 rounded-xl mb-6 flex items-center justify-center border-2 border-dashed border-slate-300 relative overflow-hidden group">
              <div className="absolute inset-0 bg-[url('https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=example_promptpay_payload')] bg-contain bg-no-repeat bg-center opacity-80 mix-blend-multiply"></div>
              <div className="z-10 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full font-bold text-slate-800 shadow-sm text-sm">
                ${total.toFixed(2)}
              </div>
            </div>

            <button 
              onClick={processPayment}
              disabled={isProcessing}
              className="w-full py-4 rounded-xl bg-blue-600 text-white font-bold text-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
            >
              {isProcessing ? t.processing : q.confirm}
            </button>
          </div>
        </div>
      )}

      {/* Receipt Modal (Printable) */}
      {completedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 print-hidden-container">
          <div className="bg-white w-full max-w-md shadow-2xl rounded-tr-xl rounded-tl-xl rounded-bl-sm rounded-br-sm relative flex flex-col max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-10 zoom-in-95 duration-300">
            {/* Modal actions (not printed) */}
            <div className="absolute top-4 right-4 flex gap-2 z-10 print-hidden">
              <button title="Print Receipt" onClick={() => window.print()} className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-colors shadow-sm">
                <Printer size={20} />
              </button>
              <button title="Close" onClick={() => setCompletedOrder(null)} className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-colors shadow-sm">
                <X size={20} />
              </button>
            </div>

            {/* Receipt Content (Printed) */}
            <div className="bg-white p-8 flex-1 overflow-y-auto" id="printable-receipt">
              <div className="flex flex-col items-center border-b-2 border-dashed border-slate-200 pb-6 mb-6">
                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white mb-4">
                  <Receipt size={32} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">CLOUD POS</h2>
                <div className="flex gap-2 items-center mt-3 bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-bold border border-green-200">
                  <CheckCircle2 size={16} /> {r.paidSuccessfully}
                </div>
              </div>

              <div className="space-y-4 mb-6 text-sm text-slate-600 font-medium">
                <div className="flex justify-between">
                  <span>{r.orderId}</span>
                  <span className="font-mono text-slate-800">#{completedOrder.id.slice(0, 8)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{r.date}</span>
                  <span className="text-slate-800">{completedOrder.date}</span>
                </div>
                <div className="flex justify-between">
                  <span>{r.paymentMethod}</span>
                  <span className="text-slate-800 uppercase">{completedOrder.method === 'qr' ? 'PROMPTPAY QR' : 'CASH'}</span>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-6">
                <table className="w-full text-sm">
                  <thead className="text-slate-400 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="text-left pb-3">{r.item}</th>
                      <th className="text-center pb-3">{r.qty}</th>
                      <th className="text-right pb-3">{r.amount}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {completedOrder.items.map((item: any) => (
                      <tr key={item.product_id} className="text-slate-700 font-medium">
                        <td className="py-3 pr-2 leading-tight">{item.name}</td>
                        <td className="py-3 text-center text-slate-500">{item.quantity}</td>
                        <td className="py-3 text-right">${item.subtotal.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t-2 border-dashed border-slate-200 mt-2 pt-6 space-y-2">
                {completedOrder.discountAmount > 0 && (
                  <>
                    <div className="flex justify-between items-center text-slate-500 text-sm px-4">
                      <span>{t.subtotal}</span>
                      <span>${completedOrder.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-green-600 text-sm font-bold px-4">
                      <span>{t.discount}</span>
                      <span>-${completedOrder.discountAmount.toFixed(2)}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl">
                  <span className="text-lg font-bold text-slate-800">{r.total}</span>
                  <span className="text-2xl font-black text-slate-900">${completedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              {completedOrder.customerName && (
                <div className="mt-6 p-4 rounded-2xl border-2 border-indigo-50 bg-indigo-50/30 font-sans">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Member Info</span>
                    <span className="text-sm font-bold text-indigo-700">{completedOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-500">{r.earnedPoints}</span>
                    <span className="text-indigo-600 font-bold">+{completedOrder.earnedPoints}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-400 mt-1">
                    <span>{r.totalPoints}</span>
                    <span>{completedOrder.newTotalPoints}</span>
                  </div>
                </div>
              )}

              <div className="mt-8 text-center text-slate-400 text-sm italic">
                {r.thankYou}
              </div>
            </div>

            {/* Bottom button (not printed) */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 print-hidden">
              <button 
                onClick={() => setCompletedOrder(null)} 
                className="w-full py-4 rounded-xl bg-slate-900 text-white font-bold text-lg hover:bg-slate-800 transition-colors shadow-md my-0"
              >
                {r.startNewSale}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Open Shift Modal */}
      {!currentShift && mounted && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in transition-all">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 text-center bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
              <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-md">
                <Calculator size={40} />
              </div>
              <h2 className="text-3xl font-black tracking-tight mb-2">{t.openShift}</h2>
              <p className="text-indigo-100 font-medium">Please enter your starting cash float</p>
            </div>
            <div className="p-8">
              <div className="space-y-6">
                <div>
                  <CustomDropdown
                    options={branches.map(b => ({ value: b.id, label: b.name, icon: <MapPin size={16} />, description: b.location }))}
                    value={selectedBranchId}
                    onChange={setSelectedBranchId}
                    label={t.branch}
                    icon={<MapPin size={20} />}
                    placeholder="Select Branch"
                    size="lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-500 mb-2 uppercase tracking-wider">{t.openingCash}</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-400">$</span>
                    <input 
                      type="number" 
                      value={openingCash}
                      onChange={e => setOpeningCash(e.target.value)}
                      placeholder="0.00"
                      className="w-full pl-10 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-3xl font-black text-slate-800 focus:border-indigo-500 focus:bg-white outline-none transition-all"
                    />
                  </div>
                </div>
                <button 
                  onClick={handleOpenShift}
                  disabled={!openingCash}
                  className="w-full py-5 bg-indigo-600 text-white rounded-2xl text-xl font-black shadow-xl shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none"
                >
                  Confirm & Start Work
                </button>
                <div className="flex gap-3 pt-6 border-t border-slate-100">
                  {userRole === 'admin' && (
                    <Link href="/categories" className="flex-1 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors shadow-sm">
                      <Settings size={20} className="text-slate-500" />
                      {t.admin}
                    </Link>
                  )}
                  <form action={logoutAction} className={userRole === 'admin' ? "flex-1" : "w-full"}>
                    <button className="w-full py-4 bg-red-50 text-red-600 border border-red-100 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-colors shadow-sm">
                      <LogOut size={20} />
                      {t.logout}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Close Shift Modal */}
      {showCloseModal && currentShift && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in transition-all">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 text-center bg-gradient-to-br from-red-600 to-rose-700 text-white">
              <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-md">
                <Banknote size={40} />
              </div>
              <h2 className="text-3xl font-black tracking-tight mb-2">{t.closeShift}</h2>
              <p className="text-red-100 font-medium">Count your cash drawer total</p>
            </div>
            <div className="p-8 text-slate-600">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-500 mb-2 uppercase tracking-wider">{t.closingCash}</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-400">$</span>
                    <input 
                      type="number" 
                      value={closingCash}
                      onChange={e => setClosingCash(e.target.value)}
                      placeholder="0.00"
                      className="w-full pl-10 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-3xl font-black text-slate-800 focus:border-red-500 focus:bg-white outline-none transition-all"
                      autoFocus
                    />
                  </div>
                </div>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setShowCloseModal(false)}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl text-lg font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleCloseShift}
                    disabled={!closingCash}
                    className="flex-1 py-4 bg-red-600 text-white rounded-2xl text-lg font-bold shadow-xl shadow-red-100 hover:bg-red-700 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none"
                  >
                    Reconcile
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {showMobileMenu && (
        <div className="fixed inset-0 z-[110] lg:hidden animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowMobileMenu(false)}></div>
          <div className="absolute inset-y-0 right-0 w-80 bg-white shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">Menu</h2>
              <button onClick={() => setShowMobileMenu(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto space-y-8">
              {/* Branch Section */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Selected Branch</label>
                <div className={`relative ${currentShift ? 'opacity-60 pointer-events-none' : ''}`}>
                  <CustomDropdown
                    options={branches.map(b => ({ value: b.id, label: b.name, icon: <MapPin size={16} /> }))}
                    value={selectedBranchId}
                    onChange={setSelectedBranchId}
                    icon={<MapPin size={18} />}
                    size="lg"
                    variant="filled"
                    placeholder="Select Branch"
                  />
                  {currentShift && <p className="text-[10px] text-amber-600 mt-1 pl-1">Close shift to change branch</p>}
                </div>
              </div>

              {/* Actions Section */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Actions</label>
                
                <div className="grid grid-cols-1 gap-2">
                  <button 
                    onClick={() => { toggleLanguage(); setShowMobileMenu(false); }}
                    className="w-full px-5 py-4 flex items-center gap-4 text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-2xl transition-all font-semibold"
                  >
                    <div className="p-2 bg-white rounded-xl shadow-sm"><Globe size={20} /></div>
                    <span className="flex-1 text-left">{t.switchLang}</span>
                  </button>

                  {currentShift && (
                    <button 
                      onClick={() => { setShowCloseModal(true); setShowMobileMenu(false); }}
                      className="w-full px-5 py-4 flex items-center gap-4 text-red-600 bg-red-50 hover:bg-red-100 rounded-2xl transition-all font-semibold"
                    >
                      <div className="p-2 bg-white rounded-xl shadow-sm"><Clock size={20} /></div>
                      <span className="flex-1 text-left">{t.closeShift}</span>
                    </button>
                  )}

                  {userRole === 'admin' && (
                    <Link 
                      href="/categories" 
                      className="w-full px-5 py-4 flex items-center gap-4 text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-2xl transition-all font-semibold"
                    >
                      <div className="p-2 bg-white rounded-xl shadow-sm"><Calculator size={20} /></div>
                      <span className="flex-1 text-left">{t.admin}</span>
                    </Link>
                  )}
                </div>
              </div>

              {/* Account Section */}
              <div className="pt-4 mt-4 border-t border-slate-100">
                <form action={logoutAction}>
                  <button className="w-full px-5 py-4 flex items-center gap-4 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all font-semibold">
                    <div className="p-2 bg-white rounded-xl shadow-sm"><LogOut size={20} /></div>
                    <span className="flex-1 text-left">{t.logout}</span>
                  </button>
                </form>
              </div>
            </div>
            
            <div className="p-6 bg-slate-50 text-center">
              <p className="text-xs text-slate-400">Cloud POS v1.2.0</p>
            </div>
          </div>
        </div>
      )}


      {/* Tailwind utility classes for printing injected inline */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * { visibility: hidden; }
          #printable-receipt, #printable-receipt * { visibility: visible; display: block; }
          #printable-receipt { position: absolute; left: 0; top: 0; width: 100%; height: auto; }
          .print-hidden, .print-hidden-container { display: none !important; }
        }
      `}} />
    </div>
  )
}
