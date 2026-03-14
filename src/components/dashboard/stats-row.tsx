'use client'
import { useDashboardStore } from '@/hooks/use-dashboard-store'
import { AnimatedCounter } from '@/components/ui/animated-counter'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUsers, faTasks, faCheckCircle, faSpinner } from '@fortawesome/free-solid-svg-icons'

export function StatsRow() {
  const { memberData, issues } = useDashboardStore()
  const completed = issues.filter(i => i.state?.type === 'completed').length
  const inProgress = issues.filter(i => i.state?.type === 'started').length

  const stats = [
    { icon: faUsers, label: 'Team Members', value: memberData.length, color: 'text-primary-light' },
    { icon: faTasks, label: 'Total Issues', value: issues.length, color: 'text-status-blue' },
    { icon: faCheckCircle, label: 'Completed', value: completed, color: 'text-status-green' },
    { icon: faSpinner, label: 'In Progress', value: inProgress, color: 'text-status-yellow' },
  ]

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 px-6 py-4">
      {stats.map(s => (
        <div key={s.label} className="bg-bg-card border border-border-default rounded-2xl p-5 flex items-center gap-4 transition-all hover:border-border-light hover:shadow-lg">
          <div className={`w-11 h-11 rounded-xl bg-bg-surface flex items-center justify-center ${s.color}`}>
            <FontAwesomeIcon icon={s.icon} />
          </div>
          <div>
            <div className="text-2xl font-bold"><AnimatedCounter target={s.value} /></div>
            <div className="text-text-secondary text-xs">{s.label}</div>
          </div>
        </div>
      ))}
    </section>
  )
}
