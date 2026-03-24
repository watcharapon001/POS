import { getProducts, addProduct, deleteProduct, updateProductStock } from '@/modules/products/application/productActions'
import { getCategories } from '@/modules/categories/application/categoryActions'
import { Trash2, Plus, Package } from 'lucide-react'

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories()
  ])

  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-500">
            <Package size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Products</h1>
            <p className="text-slate-500 mt-1">Manage your inventory and pricing</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>
            <form action={addProduct} className="w-full mt-2">
              <h2 className="font-semibold text-lg text-slate-800 mb-5">Add New Product</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Product Name</label>
                  <input name="name" required placeholder="e.g. Espresso" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Category</label>
                  <select name="category_id" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all outline-none text-slate-700">
                    <option value="">Select Category</option>
                    {categories.map((cat: any) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1.5">Price</label>
                    <input name="price" type="number" step="0.01" min="0" required placeholder="0.00" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1.5">Stock</label>
                    <input name="stock" type="number" min="0" required placeholder="0" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Barcode (Optional)</label>
                  <input name="barcode" placeholder="Scan or type" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all outline-none" />
                </div>
                <button type="submit" className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white px-4 py-3 rounded-xl transition-all font-medium shadow-sm active:scale-[0.98] mt-2">
                  <Plus size={18} />
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
        
        <div className="xl:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50/80 text-slate-500 uppercase text-xs font-semibold whitespace-nowrap">
                  <tr>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4 text-right">Price</th>
                    <th className="px-6 py-4 text-center">Stock</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center gap-2">
                          <Package size={32} className="text-slate-300" />
                          <p>No products found. Add your first product.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    products.map((p: any) => (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-6 py-4 font-medium text-slate-700 whitespace-nowrap">{p.name}</td>
                        <td className="px-6 py-4 text-slate-500 whitespace-nowrap">{p.categories?.name || 'Uncategorized'}</td>
                        <td className="px-6 py-4 text-right font-medium text-slate-700 whitespace-nowrap">${Number(p.price).toFixed(2)}</td>
                        <td className="px-6 py-4 text-center">
                          <form action={async (formData) => {
                            'use server'
                            const newStock = parseInt(formData.get('stock') as string, 10)
                            if (!isNaN(newStock)) {
                              await updateProductStock(p.id, newStock)
                            }
                          }} className="flex justify-center items-center gap-2 group/stock">
                            <input 
                              type="number" 
                              name="stock" 
                              defaultValue={p.stock} 
                              className={`w-16 px-2 py-1 text-sm border font-bold text-center rounded focus:outline-none transition-all outline-none ${p.stock > 10 ? 'bg-green-50 border-green-200 text-green-700 focus:bg-white focus:ring-2 focus:ring-green-400' : p.stock > 0 ? 'bg-amber-50 border-amber-200 text-amber-700 focus:bg-white focus:ring-2 focus:ring-amber-400' : 'bg-red-50 border-red-200 text-red-700 focus:bg-white focus:ring-2 focus:ring-red-400'}`}
                            />
                            <button type="submit" className="opacity-0 group-hover/stock:opacity-100 text-[10px] uppercase tracking-wider bg-slate-800 text-white px-2 py-1.5 rounded hover:bg-slate-700 transition-all font-bold whitespace-nowrap hidden group-hover/stock:block">
                              Save
                            </button>
                          </form>
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <form action={async () => {
                            'use server'
                            await deleteProduct(p.id)
                          }}>
                            <button type="submit" className="text-slate-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100">
                              <Trash2 size={18} />
                            </button>
                          </form>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
