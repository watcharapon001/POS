import Link from 'next/link'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { logout } from '@/modules/auth/application/authActions'
import { Package, Tags, ShoppingCart, LogOut, BarChart3, Users, MapPin, Tag, Clock, UserCog } from 'lucide-react'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )

  const { data: authData } = await supabase.auth.getUser()
  if (!authData?.user) redirect('/login')

  const { data: posUser } = await supabase
    .schema('pos')
    .from('users')
    .select('role')
    .eq('id', authData.user.id)
    .single()

  if (posUser?.role !== 'admin') {
    redirect('/pos') // Cashiers should not see the admin panel at all
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 text-white flex-col hidden md:flex h-screen sticky top-0 overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
            POS Admin
          </h2>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
          <Link href="/pos" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <ShoppingCart size={20} className="text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">POS Terminal</span>
          </Link>
          <Link href="/reports" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <BarChart3 size={20} className="text-pink-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Reports</span>
          </Link>
          <Link href="/shifts" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <Clock size={20} className="text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Shifts History</span>
          </Link>
          <Link href="/categories" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <Tags size={20} className="text-indigo-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Categories</span>
          </Link>
          <Link href="/products" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <Package size={20} className="text-purple-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Products</span>
          </Link>
          <div className="my-4 border-t border-slate-800 pt-4"></div>
          <Link href="/branches" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <MapPin size={20} className="text-teal-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Branches</span>
          </Link>
          <Link href="/employees" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <UserCog size={20} className="text-indigo-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Employees</span>
          </Link>
          <Link href="/customers" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <Users size={20} className="text-rose-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Customers</span>
          </Link>
          <Link href="/discounts" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <Tag size={20} className="text-orange-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Discounts</span>
          </Link>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <form action={logout}>
            <button className="flex items-center gap-3 px-3 py-3 w-full text-left rounded-xl text-red-400 hover:bg-red-400/10 hover:text-red-300 transition-colors font-medium">
              <LogOut size={20} />
              <span>Log Out</span>
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
