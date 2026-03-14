'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUser, faEnvelope, faLock, faEye, faEyeSlash, faArrowRight, faCircleNotch } from '@fortawesome/free-solid-svg-icons'

interface AuthFormProps {
  mode: 'login' | 'register'
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()

    try {
      if (mode === 'register') {
        if (!name.trim()) throw new Error('Please enter your name.')
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name.trim() } }
        })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
      router.push('/projects')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {mode === 'register' && (
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
            <FontAwesomeIcon icon={faUser} className="text-xs" /> Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Smith"
            className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors"
          />
        </div>
      )}

      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
          <FontAwesomeIcon icon={faEnvelope} className="text-xs" /> Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors"
          required
        />
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
          <FontAwesomeIcon icon={faLock} className="text-xs" /> Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors pr-12"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
          >
            <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors disabled:opacity-50 mt-6"
      >
        {loading ? (
          <FontAwesomeIcon icon={faCircleNotch} className="animate-spin" />
        ) : (
          <>
            {mode === 'register' ? 'Create Account' : 'Sign In'}
            <FontAwesomeIcon icon={faArrowRight} className="text-sm" />
          </>
        )}
      </button>

      {error && (
        <div className="p-3 rounded-xl bg-status-red/10 border border-status-red/20 text-status-red text-sm">
          {error}
        </div>
      )}
    </form>
  )
}
