'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ParticlesCanvas } from '@/components/landing/particles-canvas'

/* ─── Scroll-reveal hook ─── */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true) },
      { threshold: 0.1 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return { ref, className: visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8' }
}

function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const r = useReveal()
  return (
    <div ref={r.ref} className={`transition-all duration-700 ease-out ${r.className} ${className}`}>
      {children}
    </div>
  )
}

/* ─── Feature data ─── */
const features = [
  { icon: 'fa-users', title: 'Team Overview', desc: "See every team member's workload at a glance. Cards show issue counts, status breakdowns, and completion rates with animated visuals.", color: 'bg-primary/10 text-primary-light' },
  { icon: 'fa-chart-pie', title: 'Rich Analytics', desc: 'Four interactive charts: status distribution, workload comparison, priority breakdown, and team-level issue analysis.', color: 'bg-blue-500/10 text-blue-400' },
  { icon: 'fa-user-circle', title: 'Member Deep-Dive', desc: 'Click any member for a detailed modal with time-filtered views — today, 3 days, 7 days, 15 days — and their full issue table.', color: 'bg-purple-500/10 text-purple-400' },
  { icon: 'fa-ticket', title: 'Ticket Detail Panel', desc: 'Slide-out panel showing description, comments, activity timeline, sub-issues, labels, and full metadata for any ticket.', color: 'bg-emerald-500/10 text-emerald-400' },
  { icon: 'fa-triangle-exclamation', title: 'SOS Alerts', desc: 'Automatically flags high-priority tickets stale for 2–7 days with no comments or status changes. Never miss a dropped ball.', color: 'bg-red-500/10 text-red-400' },
  { icon: 'fa-clipboard-list', title: 'Standup Brief', desc: 'One-click daily standup summary: blockers, at-risk items, unassigned tickets, workload imbalances, and recent completions.', color: 'bg-yellow-500/10 text-yellow-400' },
]

const steps = [
  { n: '1', title: 'Create a project', desc: 'Sign in, choose Linear or JIRA Cloud, and connect your workspace credentials securely.' },
  { n: '2', title: 'We fetch the data', desc: 'Server-side API routes pull issues, users, and teams — your keys never touch the browser.' },
  { n: '3', title: 'Get instant insights', desc: 'Dashboard loads with team data, analytics charts, SOS alerts, and standup briefs — ready for your next meeting.' },
]

/* ─── Page ─── */
export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-bg-dark text-text-primary">
      <ParticlesCanvas />

      {/* ═══ Nav ═══ */}
      <nav className={`fixed top-0 inset-x-0 z-50 flex items-center justify-between px-8 transition-all duration-250 ${scrolled ? 'py-3 bg-bg-dark/85 backdrop-blur-xl border-b border-border' : 'py-4 bg-transparent'}`}>
        <Link href="/" className="flex items-center gap-2.5 text-xl font-bold text-text-primary no-underline">
          <img src="/logo.svg" alt="DashboardPro" className="w-9 h-9 rounded-[10px]" />
          Dashboard<span className="text-primary-light">Pro</span>
        </Link>

        {/* Desktop links */}
        <ul className={`list-none items-center gap-8 hidden md:flex`}>
          <li><a href="#features" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Features</a></li>
          <li><a href="#how-it-works" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">How It Works</a></li>
          <li><a href="#integrations" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Integrations</a></li>
          <li>
            <Link href="/login" className="bg-primary text-white px-5 py-2 rounded-md text-sm font-semibold hover:bg-primary-light hover:shadow-[0_4px_20px_var(--primary-glow)] transition-all no-underline inline-flex items-center gap-2">
              Launch App <i className="fas fa-arrow-right text-xs" />
            </Link>
          </li>
        </ul>

        {/* Hamburger */}
        <button className="md:hidden bg-transparent border-none text-text-primary text-xl cursor-pointer" onClick={() => setMenuOpen(!menuOpen)}>
          <i className={`fas ${menuOpen ? 'fa-times' : 'fa-bars'}`} />
        </button>

        {/* Mobile menu */}
        {menuOpen && (
          <ul className="absolute top-full left-0 right-0 flex flex-col gap-4 list-none bg-bg-dark/95 backdrop-blur-xl border-b border-border px-8 py-6 md:hidden">
            <li><a href="#features" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Features</a></li>
            <li><a href="#how-it-works" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">How It Works</a></li>
            <li><a href="#integrations" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Integrations</a></li>
            <li>
              <Link href="/login" className="bg-primary text-white px-5 py-2 rounded-md text-sm font-semibold no-underline inline-flex items-center gap-2">
                Launch App <i className="fas fa-arrow-right text-xs" />
              </Link>
            </li>
          </ul>
        )}
      </nav>

      {/* ═══ Hero ═══ */}
      <section className="relative z-[1] min-h-screen flex items-center justify-center text-center px-8 pt-32 pb-16">
        <div className="max-w-[780px]">
          <div className="inline-flex items-center gap-2 bg-primary/[0.08] border border-primary/20 text-primary-light px-4 py-1.5 rounded-full text-xs font-medium mb-7">
            <i className="fas fa-bolt text-[0.7rem]" /> Now with JIRA Cloud support
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6">
            Your team&apos;s work,<br />
            <span className="bg-gradient-to-r from-primary-light via-blue-400 to-purple-400 bg-clip-text text-transparent">visualized.</span>
          </h1>
          <p className="text-lg text-text-secondary max-w-[600px] mx-auto mb-10 leading-relaxed">
            Connect Linear or JIRA in seconds. Get instant analytics, workload visibility, standup briefs, and stale-ticket alerts &mdash; all in one beautiful dashboard.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/login" className="bg-gradient-to-br from-primary to-primary-light text-white px-8 py-3.5 rounded-[10px] font-semibold no-underline inline-flex items-center gap-2 shadow-[0_4px_24px_var(--primary-glow)] hover:-translate-y-0.5 hover:shadow-[0_8px_32px_var(--primary-glow)] transition-all">
              <i className="fas fa-rocket" /> Launch Dashboard
            </Link>
            <a href="#features" className="bg-transparent text-text-secondary px-8 py-3.5 rounded-[10px] font-medium border border-border-light no-underline inline-flex items-center gap-2 hover:border-primary hover:text-text-primary hover:bg-primary/[0.08] transition-all">
              <i className="fas fa-sparkles" /> See Features
            </a>
          </div>

          {/* Dashboard Mockup */}
          <Reveal className="mt-16">
            <div className="relative">
              <div className="absolute w-[300px] h-[300px] bg-[radial-gradient(circle,var(--primary-glow)_0%,transparent_70%)] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none -z-10 rounded-full" />
              <div className="bg-bg-card border border-border-light rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_40px_rgba(94,106,210,0.12)] max-w-[800px] mx-auto">
                <div className="flex items-center gap-1.5 px-4 py-3 bg-bg-surface border-b border-border">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="p-5 flex flex-col gap-4">
                  {/* Mockup nav */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <img src="/logo.svg" alt="" className="w-4 h-4 rounded-sm" /> Dashboard<span className="text-primary-light">Pro</span>
                    </div>
                    <div className="flex gap-1.5">
                      {['fa-clipboard-list', 'fa-triangle-exclamation', 'fa-sync-alt'].map(ic => (
                        <div key={ic} className="w-6 h-6 bg-bg-elevated rounded-md flex items-center justify-center">
                          <i className={`fas ${ic} text-[0.55rem] text-text-muted`} />
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                    {[{ v: '12', l: 'Members', c: 'text-primary-light' }, { v: '248', l: 'Issues', c: '' }, { v: '143', l: 'Completed', c: 'text-emerald-400' }, { v: '37', l: 'In Progress', c: 'text-yellow-400' }].map(s => (
                      <div key={s.l} className="bg-bg-surface rounded-lg p-3 border border-border">
                        <div className={`text-lg font-bold ${s.c}`}>{s.v}</div>
                        <div className="text-[0.55rem] text-text-muted mt-0.5">{s.l}</div>
                      </div>
                    ))}
                  </div>
                  {/* Charts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div className="bg-bg-surface rounded-lg p-3 border border-border h-[90px] overflow-hidden">
                      <div className="text-[0.6rem] text-text-muted mb-2">Issue Status</div>
                      <div className="w-[50px] h-[50px] rounded-full border-[6px] border-primary border-r-emerald-400 border-b-yellow-400 mx-auto" />
                    </div>
                    <div className="bg-bg-surface rounded-lg p-3 border border-border h-[90px] overflow-hidden">
                      <div className="text-[0.6rem] text-text-muted mb-2">Workload</div>
                      <div className="flex items-end gap-1 h-[50px]">
                        {[80, 65, 90, 45, 70, 55, 35].map((h, i) => (
                          <div key={i} className="flex-1 rounded-t-sm" style={{ height: `${h}%`, background: h > 85 ? 'var(--red)' : h > 65 ? 'var(--yellow)' : 'var(--primary)' }} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ Integrations ═══ */}
      <section id="integrations" className="relative z-[1] text-center py-16 px-8">
        <p className="text-xs text-text-muted uppercase tracking-[0.15em] font-medium mb-6">Works with your favorite tools</p>
        <div className="flex justify-center gap-6 flex-wrap">
          <Reveal>
            <div className="bg-bg-card border border-border-light rounded-[10px] px-10 py-5 flex items-center gap-3 hover:border-primary hover:shadow-[0_0_40px_rgba(94,106,210,0.12)] transition-all">
              <i className="fas fa-chart-line text-2xl text-primary-light" />
              <span className="text-base font-semibold">Linear</span>
            </div>
          </Reveal>
          <Reveal>
            <div className="bg-bg-card border border-border-light rounded-[10px] px-10 py-5 flex items-center gap-3 hover:border-primary hover:shadow-[0_0_40px_rgba(94,106,210,0.12)] transition-all">
              <i className="fab fa-jira text-2xl text-primary-light" />
              <span className="text-base font-semibold">JIRA Cloud</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ Features ═══ */}
      <section id="features" className="relative z-[1] py-24 px-8 max-w-[1200px] mx-auto">
        <Reveal><p className="inline-flex items-center gap-1.5 text-primary-light text-xs font-semibold uppercase tracking-[0.12em] mb-3"><i className="fas fa-sparkles" /> Features</p></Reveal>
        <Reveal><h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Everything you need to understand your team&apos;s velocity</h2></Reveal>
        <Reveal><p className="text-text-secondary text-base max-w-[600px] mb-14">A single dashboard that turns your issue tracker data into actionable insights.</p></Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(f => (
            <Reveal key={f.title}>
              <div className="bg-bg-card border border-border rounded-2xl p-8 hover:border-border-light hover:bg-bg-card-hover hover:-translate-y-1 hover:shadow-[0_4px_24px_rgba(0,0,0,0.25),0_0_40px_rgba(94,106,210,0.12)] transition-all">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg mb-5 ${f.color}`}>
                  <i className={`fas ${f.icon}`} />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ How It Works ═══ */}
      <section id="how-it-works" className="relative z-[1] py-24 px-8 max-w-[1200px] mx-auto">
        <Reveal><p className="inline-flex items-center gap-1.5 text-primary-light text-xs font-semibold uppercase tracking-[0.12em] mb-3"><i className="fas fa-route" /> How It Works</p></Reveal>
        <Reveal><h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Up and running in 30 seconds</h2></Reveal>
        <Reveal><p className="text-text-secondary text-base max-w-[600px] mb-14">Sign up, connect your provider, and explore your team analytics instantly.</p></Reveal>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-8 left-[calc(16.66%+24px)] right-[calc(16.66%+24px)] h-0.5 bg-gradient-to-r from-primary via-primary-light to-primary opacity-30" />

          {steps.map(s => (
            <Reveal key={s.n} className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-light rounded-full flex items-center justify-center text-xl font-extrabold text-white mx-auto mb-5 relative z-[1] shadow-[0_4px_20px_var(--primary-glow)]">
                {s.n}
              </div>
              <h3 className="text-lg font-semibold mb-2">{s.title}</h3>
              <p className="text-text-secondary text-sm leading-relaxed">{s.desc}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ Highlight Band ═══ */}
      <section className="relative z-[1] py-20 px-8 bg-gradient-to-b from-transparent via-primary/5 to-transparent">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <Reveal>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">Built for security.<br />Server-side API routes.</h2>
            <p className="text-text-secondary text-[0.95rem] leading-relaxed mb-6">
              DashboardPro stores your credentials securely in Supabase with row-level security. API keys are only used server-side &mdash; they never reach the browser.
            </p>
            <ul className="flex flex-col gap-3 list-none">
              {[
                'Credentials encrypted at rest in Supabase',
                'Server-side API routes — keys never in browser',
                'Row-level security — users see only their data',
                'Supabase Auth with email/password',
                'Beautiful dark UI with smooth animations',
              ].map(t => (
                <li key={t} className="flex items-center gap-2.5 text-sm text-text-secondary">
                  <i className="fas fa-check text-emerald-400 text-xs shrink-0" /> {t}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal>
            <div className="bg-bg-card border border-border-light rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
              <div className="bg-bg-surface px-4 py-2.5 flex items-center gap-1.5 border-b border-border">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="p-5 font-mono text-xs leading-[1.8] text-text-secondary">
                <span className="text-text-muted">{'// Provider architecture'}</span><br /><br />
                <span className="text-primary-light">UI</span> / Dashboard / Panels / Charts<br />
                {'         │'}<br />
                {'   '}<span className="text-blue-400">api</span> <span className="text-text-muted">(server routes)</span><br />
                {'     ┌──┴──┐'}<br />
                <span className="text-purple-400">linearApi</span>{'  '}<span className="text-purple-400">jiraApi</span><br /><br />
                <span className="text-text-muted">{'// One interface, two providers'}</span><br />
                <span className="text-blue-400">api</span>.<span className="text-emerald-400">getIssues</span>()<br />
                <span className="text-blue-400">api</span>.<span className="text-emerald-400">getUsers</span>()<br />
                <span className="text-blue-400">api</span>.<span className="text-emerald-400">getTeams</span>()<br />
                <span className="text-blue-400">api</span>.<span className="text-emerald-400">getIssueDetail</span>(<span className="text-purple-400">id</span>)
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="relative z-[1] text-center py-28 px-8">
        <Reveal><h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">Ready to see your team&apos;s analytics?</h2></Reveal>
        <Reveal><p className="text-text-secondary text-base mb-10">Sign up for free. Connect in seconds.</p></Reveal>
        <Reveal>
          <Link href="/login" className="bg-gradient-to-br from-primary to-primary-light text-white px-10 py-4 rounded-[10px] text-lg font-semibold no-underline inline-flex items-center gap-2 shadow-[0_4px_24px_var(--primary-glow)] hover:-translate-y-0.5 hover:shadow-[0_8px_32px_var(--primary-glow)] transition-all">
            <i className="fas fa-rocket" /> Open DashboardPro
          </Link>
        </Reveal>
        <Reveal>
          <div className="mt-5 flex justify-center gap-6 text-text-muted text-sm">
            <span className="flex items-center gap-1.5"><i className="fas fa-chart-line text-primary-light" /> Linear</span>
            <span className="flex items-center gap-1.5"><i className="fab fa-jira text-blue-400" /> JIRA Cloud</span>
          </div>
        </Reveal>
      </section>

      {/* ═══ Footer ═══ */}
      <footer className="relative z-[1] border-t border-border max-w-[1200px] mx-auto px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-text-muted">
          <img src="/logo.svg" alt="" className="w-[18px] h-[18px] rounded" /> DashboardPro &copy; {new Date().getFullYear()}
        </div>
        <ul className="flex gap-6 list-none">
          <li><Link href="/login" className="text-text-muted text-sm no-underline hover:text-text-secondary transition-colors">Launch App</Link></li>
          <li><a href="#features" className="text-text-muted text-sm no-underline hover:text-text-secondary transition-colors">Features</a></li>
        </ul>
      </footer>
    </div>
  )
}
