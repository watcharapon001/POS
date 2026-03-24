import { login, signUp } from '@/modules/auth/application/authActions'
import { Store, UserPlus, LogIn } from 'lucide-react'

export default async function LoginPage(props: {
  searchParams: Promise<{ message: string }>
}) {
  const searchParams = await props.searchParams;
  const message = searchParams?.message;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[url('/noise.png')] opacity-10 mix-blend-overlay pointer-events-none"></div>
      
      <div className="w-full max-w-md bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 md:p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500"></div>
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl"></div>
        
        <div className="flex flex-col items-center mb-10 relative z-10">
          <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.4)] mb-5 text-white transform transition-transform hover:scale-105">
            <Store size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">System Access</h1>
          <p className="text-indigo-200/70 mt-2 text-sm text-center">Login or register to access the POS system</p>
        </div>

        <form className="flex flex-col gap-5 relative z-10">
          {message && (
            <div className={`p-3 border rounded-xl text-sm md:text-base text-center animate-in fade-in slide-in-from-top-2 ${message.startsWith('Could not') ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-green-500/10 border-green-500/30 text-green-400'}`}>
              {message}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-indigo-100/90 pl-1" htmlFor="email">
              Email Address
            </label>
            <input
              className="w-full px-4 py-3.5 rounded-xl bg-black/20 border border-white/5 text-white placeholder-indigo-200/30 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all backdrop-blur-sm"
              name="email"
              id="email"
              placeholder="admin@pos.com"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-indigo-100/90 pl-1" htmlFor="password">
              Password
            </label>
            <input
              className="w-full px-4 py-3.5 rounded-xl bg-black/20 border border-white/5 text-white placeholder-indigo-200/30 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all backdrop-blur-sm"
              type="password"
              name="password"
              id="password"
              placeholder="••••••••"
              required
            />
          </div>

          <div className="flex gap-3 mt-4">
            <button 
              formAction={login}
              className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 hover:from-indigo-500 hover:to-purple-500 transform hover:-translate-y-0.5 transition-all shadow-[0_10px_20px_rgba(99,102,241,0.3)] active:translate-y-0"
            >
              <LogIn size={18} />
              Sign In
            </button>
            <button 
              formAction={signUp}
              className="flex-1 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white font-semibold flex items-center justify-center gap-2 hover:bg-white/10 transform hover:-translate-y-0.5 transition-all active:translate-y-0 backdrop-blur-sm"
              title="Creates a new account"
            >
              <UserPlus size={18} />
              Sign Up
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
