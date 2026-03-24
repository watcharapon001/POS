import { getCategories, addCategory, deleteCategory } from '@/modules/categories/application/categoryActions'
import { Trash2, Plus, Tags } from 'lucide-react'

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <div className="p-8 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-500">
            <Tags size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Categories</h1>
            <p className="text-slate-500 mt-1">Manage product categories</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
            <form action={addCategory} className="w-full mt-2">
              <h2 className="font-semibold text-lg text-slate-800 mb-5">Add New Category</h2>
              <div className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-slate-600 mb-1.5">Category Name</label>
                  <input 
                    name="name" 
                    id="name" 
                    required 
                    placeholder="e.g. Beverages" 
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-slate-700 bg-slate-50 hover:bg-white"
                  />
                </div>
                <button type="submit" className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white px-4 py-3 rounded-xl transition-all font-medium shadow-sm active:scale-[0.98]">
                  <Plus size={18} />
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
        
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/80 text-slate-500 uppercase text-xs font-semibold">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="px-6 py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center gap-2">
                        <Tags size={32} className="text-slate-300" />
                        <p>No categories found. Create one to get started.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  categories.map((cat: {id: string, name: string}) => (
                    <tr key={cat.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-4 font-medium text-slate-700">{cat.name}</td>
                      <td className="px-6 py-4 text-right">
                        <form action={async () => {
                          'use server'
                          await deleteCategory(cat.id)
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
  )
}
