'use client'

import { useState, useEffect } from 'react'
import { Plus, MapPin, Tag } from 'lucide-react'
import CustomDropdown from '@/components/CustomDropdown'
import { addProduct } from '@/modules/products/application/productActions'
import { useRouter } from 'next/navigation'
import { useErrorStore } from '@/store/useErrorStore'

export default function AddProductForm({ categories, branches, selectedBranchId }: { categories: any[], branches: any[], selectedBranchId: string | null }) {
  const router = useRouter()
  const [categoryId, setCategoryId] = useState('')
  const [branchId, setBranchId] = useState(selectedBranchId || '')
  const showError = useErrorStore(s => s.showError)
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Sync when parent's branch filter changes
  useEffect(() => {
    if (selectedBranchId) setBranchId(selectedBranchId)
  }, [selectedBranchId])

  // Clear error when user fixes the field
  useEffect(() => {
    if (categoryId && errors.category) {
      setErrors(prev => ({ ...prev, category: false }))
    }
  }, [categoryId, errors.category])

  const categoryOptions = [
    { value: '', label: 'Select Category', icon: <Tag size={14} className="text-slate-400" /> },
    ...categories.map((cat: any) => ({
      value: cat.id,
      label: cat.name,
      icon: <Tag size={14} />
    }))
  ]

  const validate = (formData: FormData): boolean => {
    const newErrors: Record<string, boolean> = {}
    const name = formData.get('name') as string
    const price = formData.get('price') as string
    const stock = formData.get('stock') as string

    if (!name?.trim()) newErrors.name = true
    if (!categoryId) newErrors.category = true
    if (!price || Number(price) < 0) newErrors.price = true
    if (!stock || Number(stock) < 0) newErrors.stock = true

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      const messages = []
      if (newErrors.name) messages.push('Product Name')
      if (newErrors.category) messages.push('Category')
      if (newErrors.price) messages.push('Price')
      if (newErrors.stock) messages.push('Stock')
      showError(`Please fill in: ${messages.join(', ')}`, 'Validation')
      return false
    }
    return true
  }

  const inputClass = (field: string) =>
    `w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:bg-white transition-all outline-none ${
      errors[field]
        ? 'bg-red-50 border-red-300 focus:ring-red-400 text-red-800 placeholder-red-300'
        : 'bg-slate-50 border-slate-200 focus:ring-purple-500'
    }`

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>
      <form action={async (formData) => {
        if (isSubmitting) return
        if (!validate(formData)) return
        setIsSubmitting(true)
        try {
          formData.set('category_id', categoryId)
          formData.set('branch_id', branchId)
          await addProduct(formData)
          router.refresh()
        } catch (e) {
          showError('Failed to save product', 'Save Error')
        } finally {
          setIsSubmitting(false)
        }
      }} className="w-full mt-2">
        <h2 className="font-semibold text-lg text-slate-800 mb-5">Add New Product</h2>
        <div className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-1.5 ${errors.name ? 'text-red-500' : 'text-slate-600'}`}>
              Product Name {errors.name && <span className="text-red-400 text-xs">*</span>}
            </label>
            <input
              name="name"
              placeholder="e.g. Espresso"
              onChange={() => errors.name && setErrors(prev => ({ ...prev, name: false }))}
              className={inputClass('name')}
            />
          </div>

          <CustomDropdown
            options={categoryOptions}
            value={categoryId}
            onChange={(v) => { setCategoryId(v); setErrors(prev => ({ ...prev, category: false })) }}
            label={errors.category ? '⚠ Category' : 'Category'}
            icon={<Tag size={16} />}
            placeholder="Select Category"
            size="md"
            error={errors.category}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-1.5 ${errors.price ? 'text-red-500' : 'text-slate-600'}`}>
                Price {errors.price && <span className="text-red-400 text-xs">*</span>}
              </label>
              <input
                name="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                onChange={() => errors.price && setErrors(prev => ({ ...prev, price: false }))}
                className={inputClass('price')}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1.5 ${errors.stock ? 'text-red-500' : 'text-slate-600'}`}>
                Stock {errors.stock && <span className="text-red-400 text-xs">*</span>}
              </label>
              <input
                name="stock"
                type="number"
                min="0"
                placeholder="0"
                onChange={() => errors.stock && setErrors(prev => ({ ...prev, stock: false }))}
                className={inputClass('stock')}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Branch</label>
            <div className="flex items-center gap-2.5 px-4 py-3 bg-purple-50 border border-purple-100 rounded-xl text-purple-700">
              <MapPin size={16} className="text-purple-400 flex-shrink-0" />
              <span className="text-sm font-bold truncate">{branches.find((b: any) => b.id === branchId)?.name || 'No branch'}</span>
              <span className="ml-auto text-[10px] font-bold text-purple-400 bg-purple-100 px-2 py-0.5 rounded-full whitespace-nowrap">Auto</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Barcode (Optional)</label>
            <input name="barcode" placeholder="Scan or type" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all outline-none" />
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white px-4 py-3 rounded-xl transition-all font-medium shadow-sm active:scale-[0.98] mt-2 disabled:opacity-50 disabled:cursor-not-allowed">
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Plus size={18} />
                Save Product
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
