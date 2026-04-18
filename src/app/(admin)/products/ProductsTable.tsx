'use client'

import { useState } from 'react'
import { Trash2, Plus, Minus, MapPin, Package } from 'lucide-react'
import { deleteProduct, updateProductStock } from '@/modules/products/application/productActions'
import { useRouter } from 'next/navigation'
import { useErrorStore } from '@/store/useErrorStore'

export default function ProductsTable({ products, branches }: { products: any[], branches: any[] }) {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const showError = useErrorStore(s => s.showError)

  const handleQuickStock = async (productId: string, currentStock: number, amount: number) => {
    const newStock = currentStock + amount
    if (newStock < 0) return
    setLoadingId(productId)
    try {
      await updateProductStock(productId, newStock)
      router.refresh()
    } catch (e) {
      showError('Failed to update stock', 'Stock Error')
    } finally {
      setLoadingId(null)
    }
  }

  const handleDelete = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    setLoadingId(productId)
    try {
      await deleteProduct(productId)
      router.refresh()
    } catch (e) {
      showError('Failed to delete product', 'Delete Error')
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50/80 text-slate-500 uppercase text-xs font-semibold whitespace-nowrap">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4 text-right">Price</th>
              <th className="px-6 py-4 text-center">Stock</th>
              <th className="px-6 py-4 text-center">Quick Restock</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <Package size={32} className="text-slate-300" />
                    <p>No products in this branch. Add your first product.</p>
                  </div>
                </td>
              </tr>
            ) : (
              products.map((p: any) => (
                <tr key={p.id} className={`hover:bg-slate-50/80 transition-colors group ${loadingId === p.id ? 'opacity-50' : ''}`}>
                  <td className="px-6 py-4 font-medium text-slate-700 whitespace-nowrap">{p.name}</td>
                  <td className="px-6 py-4 text-slate-500 whitespace-nowrap">{p.categories?.name || 'Uncategorized'}</td>
                  <td className="px-6 py-4 text-right font-medium text-slate-700 whitespace-nowrap">${Number(p.price).toFixed(2)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-bold ${
                      p.stock > 10 ? 'bg-green-50 text-green-700 border border-green-200' :
                      p.stock > 0 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button 
                        onClick={() => handleQuickStock(p.id, p.stock, -1)}
                        disabled={loadingId === p.id || p.stock <= 0}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Remove 1"
                      >
                        <Minus size={14} strokeWidth={3} />
                      </button>
                      <button 
                        onClick={() => handleQuickStock(p.id, p.stock, 10)}
                        disabled={loadingId === p.id}
                        className="px-2.5 h-8 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors text-xs font-bold disabled:opacity-30"
                        title="Add 10"
                      >
                        +10
                      </button>
                      <button 
                        onClick={() => handleQuickStock(p.id, p.stock, 50)}
                        disabled={loadingId === p.id}
                        className="px-2.5 h-8 flex items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors text-xs font-bold disabled:opacity-30"
                        title="Add 50"
                      >
                        +50
                      </button>
                      <button 
                        onClick={() => handleQuickStock(p.id, p.stock, 100)}
                        disabled={loadingId === p.id}
                        className="px-2.5 h-8 flex items-center justify-center rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors text-xs font-bold disabled:opacity-30"
                        title="Add 100"
                      >
                        +100
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <button 
                      onClick={() => handleDelete(p.id)}
                      disabled={loadingId === p.id}
                      className="text-slate-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
