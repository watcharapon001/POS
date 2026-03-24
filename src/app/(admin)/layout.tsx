import Link from 'next/link'
import { logout } from '@/modules/auth/application/authActions'
import { Package, Tags, ShoppingCart, LogOut, BarChart3 } from 'lucide-react'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 text-white flex-col hidden md:flex">
        <div className="p-6">
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
            POS Admin
          </h2>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <Link href="/pos" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <ShoppingCart size={20} className="text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">POS Terminal</span>
          </Link>
          <Link href="/reports" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <BarChart3 size={20} className="text-pink-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Reports</span>
          </Link>
          <Link href="/categories" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <Tags size={20} className="text-indigo-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Categories</span>
          </Link>
          <Link href="/products" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800/50 text-slate-300 hover:text-white transition-all group">
            <Package size={20} className="text-purple-400 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Products</span>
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
