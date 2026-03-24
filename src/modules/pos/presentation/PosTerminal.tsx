'use client'

import { useState, useMemo, useEffect } from 'react'
import { useCartStore } from '@/store/useCartStore'
import { useLanguageStore } from '@/store/useLanguageStore'
import { translations } from '@/lib/translations'
import { Search, ShoppingCart, Trash2, Plus, Minus, Banknote, LogOut, PackageSearch, Tag, Receipt, QrCode, X, Printer, CheckCircle2, Globe } from 'lucide-react'
import { createOrder } from '@/modules/pos/application/posActions'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function PosTerminal({ products, categories, logoutAction }: { products: any[], categories: any[], logoutAction: () => Promise<void> }) {
  const router = useRouter()
  
  // Hydration fix for Zustand persist
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const { language, toggleLanguage } = useLanguageStore()
  
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'cash'|'qr'>('cash')

  // Modals state
  const [showQRModal, setShowQRModal] = useState(false)
  const [completedOrder, setCompletedOrder] = useState<any>(null)

  const { cartItems, total, addToCart, updateQuantity, removeFromCart, clearCart } = useCartStore()

  // Translations
  const t = mounted ? translations[language].pos : translations.en.pos
  const r = mounted ? translations[language].receipt : translations.en.receipt
  const q = mounted ? translations[language].qr : translations.en.qr

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.barcode && p.barcode.includes(searchQuery));
      const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
      return matchesSearch && matchesCategory;
    })
  }, [products, searchQuery, selectedCategory])

  const processPayment = async () => {
    if (cartItems.length === 0) return
    setIsProcessing(true)
    try {
      const items = cartItems.map(i => ({ product_id: i.product_id, quantity: i.quantity, price: i.price, name: i.name, subtotal: i.subtotal }))
      const { orderId } = await createOrder(total, paymentMethod, items)
      
      // Save order for receipt
      setCompletedOrder({
        id: orderId,
        items: [...items],
        total: total,
        method: paymentMethod,
        date: new Date().toLocaleString()
      })
      
      clearCart()
      setShowQRModal(false)
      router.refresh()
    } catch (e) {
      alert('Checkout failed')
      console.error(e)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCheckoutClick = () => {
    if (paymentMethod === 'qr') {
      setShowQRModal(true)
    } else {
      processPayment()
    }
  }

  if (!mounted) return <div className="h-screen bg-slate-50"></div>

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-slate-50 overflow-hidden font-sans">
      {/* LEFT PANEL - PRODUCTS */}
      <div className="flex-1 flex flex-col h-full overflow-hidden print-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10 shadow-sm print-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 flex-1">
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight mr-4 whitespace-nowrap">Cloud POS</h1>
            
            <div className="relative max-w-md w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-slate-400" />
              </div>
              <input 
                type="text" 
                placeholder={t.searchPlaceholder} 
                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleLanguage}
              className="px-3 py-2 flex items-center gap-1.5 text-sm font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-xl hover:bg-indigo-100 transition-colors"
            >
              <Globe size={16} />
              {t.switchLang}
            </button>
            <Link href="/categories" className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors whitespace-nowrap">
              {t.admin}
            </Link>
            <form action={logoutAction}>
              <button className="p-2.5 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors" title={t.logout}>
                <LogOut size={20} />
              </button>
            </form>
          </div>
        </header>

        {/* Categories scroll */}
        <div className="bg-white border-b border-slate-100 p-3 overflow-x-auto flex gap-2 hide-scrollbar print-hidden">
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
                  onClick={() => addToCart({ id: product.id, name: product.name, price: Number(product.price) })}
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
      </div>

      {/* RIGHT PANEL - CART */}
      <div className="w-full lg:w-[400px] xl:w-[450px] bg-white border-l border-slate-200 flex flex-col h-full shadow-2xl z-20 print-hidden">
        <div className="p-5 flex justify-between items-center bg-gradient-to-b from-slate-50 to-white">
          <div className="flex items-center gap-3 text-slate-800">
            <div className="p-2.5 bg-indigo-100 rounded-xl text-indigo-600">
              <ShoppingCart size={22} />
            </div>
            <h2 className="text-xl font-bold tracking-tight">{t.currentOrder}</h2>
          </div>
          <span className="bg-indigo-100 text-indigo-700 py-1.5 px-3 rounded-full text-sm font-bold shadow-sm">
            {cartItems.length} {cartItems.length === 1 ? t.item : t.items}
          </span>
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
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        className="p-1.5 text-slate-600 hover:bg-white hover:text-indigo-600 hover:shadow-sm rounded-lg transition-all"
                      >
                        <Minus size={16} strokeWidth={3} />
                      </button>
                      <span className="w-8 text-center font-bold text-slate-800">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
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
          <div className="flex justify-between items-center mb-2 text-slate-500 text-sm font-semibold px-2">
            <span>{t.subtotal}</span>
            <span>${total.toFixed(2)}</span>
          </div>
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

              <div className="border-t-2 border-dashed border-slate-200 mt-2 pt-6">
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl">
                  <span className="text-lg font-bold text-slate-800">{r.total}</span>
                  <span className="text-2xl font-black text-slate-900">${completedOrder.total.toFixed(2)}</span>
                </div>
              </div>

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
