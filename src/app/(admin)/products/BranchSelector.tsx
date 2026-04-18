'use client'

import { useRouter } from 'next/navigation'
import { MapPin } from 'lucide-react'
import CustomDropdown from '@/components/CustomDropdown'

export default function BranchSelector({ branches, selectedBranchId, productCount }: { branches: any[], selectedBranchId: string | null, productCount: number }) {
  const router = useRouter()

  const branchOptions = branches.map((b: any) => ({
    value: b.id,
    label: b.name,
    icon: <MapPin size={14} />,
    description: b.location || undefined
  }))

  return (
    <div className="mb-6 flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
      <CustomDropdown
        options={branchOptions}
        value={selectedBranchId}
        onChange={(val) => router.push(`/products?branch=${val}`)}
        label="Branch"
        icon={<MapPin size={18} />}
        searchable={branches.length > 5}
        size="md"
        className="flex-1 max-w-sm"
      />
      <span className="text-xs text-slate-400 font-medium bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
        {productCount} products
      </span>
    </div>
  )
}
