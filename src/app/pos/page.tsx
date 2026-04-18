import { getProducts } from '@/modules/products/application/productActions'
import { getCategories } from '@/modules/categories/application/categoryActions'
import PosTerminal from '@/modules/pos/presentation/PosTerminal'
import { logout } from '@/modules/auth/application/authActions'
import { getBranches } from '@/modules/branches/application/branchActions'
import { getDiscounts } from '@/modules/discounts/application/discountActions'
import { getActiveShift } from '@/modules/shifts/application/shiftActions'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

export default async function PosPage() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )

  const { data: authData } = await supabase.auth.getUser()
  let userRole = 'cashier'
  if (authData?.user) {
    const { data: posUser } = await supabase.schema('pos').from('users').select('role').eq('id', authData.user.id).single()
    userRole = posUser?.role || 'cashier'
  }

  const [products, categories, branches, discounts, activeShift] = await Promise.all([
    getProducts(),
    getCategories(),
    getBranches(),
    getDiscounts(),
    getActiveShift()
  ])

  return <PosTerminal products={products} categories={categories} branches={branches} discounts={discounts} activeShift={activeShift} logoutAction={logout} userRole={userRole} />
}
