'use client'
import { Avatar } from '@/components/ui/avatar'
import type { MemberData } from '@/lib/types'

interface MemberCardProps {
  member: MemberData
  index: number
  onClick: () => void
}

export function MemberCard({ member, index, onClick }: MemberCardProps) {
  const name = member.displayName || member.name
  const total = member.issueCount
  const entries = Object.entries(member.statusBreakdown).sort((a, b) => b[1] - a[1])

  return (
    <div
      onClick={onClick}
      className="bg-bg-card border border-border-default rounded-2xl p-5 cursor-pointer transition-all duration-250 hover:bg-bg-card-hover hover:border-border-light hover:-translate-y-0.5 hover:shadow-lg animate-[fadeIn_0.4s_ease-out]"
      style={{ animationDelay: `${index * 0.07}s`, animationFillMode: 'backwards' }}
    >
      <div className="flex items-center gap-3 mb-4">
        <Avatar name={name} url={member.avatarUrl} />
        <div className="min-w-0">
          <h3 className="text-sm font-semibold truncate">{name}</h3>
          <div className="text-xs text-text-muted truncate">{member.email || ''}</div>
        </div>
      </div>
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-2xl font-bold text-primary-light">{member.issueCount}</span>
        <span className="text-xs text-text-secondary">assigned issues</span>
      </div>
      {total > 0 && (
        <>
          <div className="h-1.5 rounded-full overflow-hidden flex bg-bg-surface mb-2">
            {entries.map(([sName, count]) => (
              <div
                key={sName}
                style={{ width: `${(count / total * 100).toFixed(1)}%`, background: member.statusColors[sName] || '#6e7681' }}
                title={`${sName}: ${count}`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {entries.map(([sName, count]) => (
              <span key={sName} className="flex items-center gap-1 text-[0.68rem] text-text-secondary">
                <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: member.statusColors[sName] || '#6e7681' }} />
                {sName} {count}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
