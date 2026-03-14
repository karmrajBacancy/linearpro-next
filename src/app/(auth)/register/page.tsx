import Link from 'next/link'
import { AuthForm } from '@/components/auth/auth-form'

export default function RegisterPage() {
  return (
    <div className="w-full max-w-[440px] bg-bg-card/90 backdrop-blur-2xl border border-border-light rounded-3xl p-10 shadow-2xl animate-[cardEntry_0.8s_ease-out]">
      <div className="text-center mb-10">
        <div className="w-[60px] h-[60px] mx-auto mb-5 rounded-2xl overflow-hidden shadow-[0_8px_32px_rgba(94,106,210,0.4)] animate-[float_4s_ease-in-out_infinite]">
          <img src="/logo.svg" alt="DashboardPro" className="w-full h-full" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard<span className="text-primary-light">Pro</span></h1>
        <p className="text-text-muted text-sm mt-1 tracking-wide">Team Analytics Dashboard</p>
      </div>

      <div className="flex bg-bg-surface rounded-[10px] p-1 mb-7 border border-border-default">
        <Link href="/login" className="flex-1 py-2.5 px-4 text-text-secondary text-center text-sm font-medium rounded-[6px] hover:text-text-primary transition-colors">
          Sign In
        </Link>
        <div className="flex-1 py-2.5 px-4 bg-primary text-white text-center text-sm font-medium rounded-[6px] shadow-[0_2px_8px_rgba(94,106,210,0.3)]">
          Register
        </div>
      </div>

      <AuthForm mode="register" />
    </div>
  )
}
