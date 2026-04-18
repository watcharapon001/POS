import { getProducts } from '@/modules/products/application/productActions'
import { getCategories } from '@/modules/categories/application/categoryActions'
import { getBranches } from '@/modules/branches/application/branchActions'
import { Package } from 'lucide-react'
import Link from 'next/link'
import ProductsTable from './ProductsTable'
import BranchSelector from './BranchSelector'
import AddProductForm from './AddProductForm'

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ branch?: string }> }) {
  const params = await searchParams
  const [products, categories, branches] = await Promise.all([
    getProducts(),
    getCategories(),
    getBranches()
  ])

  const selectedBranchId = params.branch || (branches.length > 0 ? branches[0].id : null)
  const filteredProducts = selectedBranchId 
    ? products.filter((p: any) => p.branch_id === selectedBranchId)
    : products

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
        <Link href="/pos" className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors">
          ← Back to POS
        </Link>
      </div>

      {/* Branch Filter Dropdown */}
      <BranchSelector branches={branches} selectedBranchId={selectedBranchId} productCount={filteredProducts.length} />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-1">
          <AddProductForm categories={categories} branches={branches} selectedBranchId={selectedBranchId} />
        </div>
        
        <div className="xl:col-span-3">
          <ProductsTable products={filteredProducts} branches={branches} />
        </div>
      </div>
    </div>
  )
}
