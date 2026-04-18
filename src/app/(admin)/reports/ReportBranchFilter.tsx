'use client'

import { useRouter } from 'next/navigation'
import { MapPin } from 'lucide-react'
import CustomDropdown from '@/components/CustomDropdown'

export default function ReportBranchFilter({ branches, selectedBranchId }: { branches: any[], selectedBranchId: string | null }) {
  const router = useRouter()

  const options = [
    { value: 'all', label: 'All Branches', icon: <MapPin size={14} /> },
    ...branches.map((b: any) => ({
      value: b.id,
      label: b.name,
      icon: <MapPin size={14} />,
      description: b.location || undefined
    }))
  ]

  return (
    <CustomDropdown
      options={options}
      value={selectedBranchId || 'all'}
      onChange={(val) => {
        if (val === 'all') router.push('/reports')
        else router.push(`/reports?branch=${val}`)
      }}
      label="Branch Filter"
      icon={<MapPin size={16} />}
      size="md"
    />
  )
}
