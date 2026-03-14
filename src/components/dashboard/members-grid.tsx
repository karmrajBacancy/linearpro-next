'use client'
import { useDashboardStore } from '@/hooks/use-dashboard-store'
import { MemberCard } from './member-card'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUserGroup, faUsersSlash } from '@fortawesome/free-solid-svg-icons'
import type { MemberData } from '@/lib/types'

interface MembersGridProps {
  onMemberClick: (member: MemberData) => void
}

export function MembersGrid({ onMemberClick }: MembersGridProps) {
  const { memberData, sortBy, setSortBy } = useDashboardStore()

  let members = [...memberData]
  if (sortBy === 'issues') {
    members.sort((a, b) => b.issueCount - a.issueCount)
  } else {
    members.sort((a, b) => (a.displayName || a.name).localeCompare(b.displayName || b.name))
  }

  return (
    <section className="px-6 py-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <FontAwesomeIcon icon={faUserGroup} className="text-primary-light" /> Team Members
        </h2>
        <div className="flex gap-1">
          {(['issues', 'name'] as const).map(s => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${sortBy === s ? 'bg-primary text-white' : 'text-text-secondary hover:text-text-primary hover:bg-bg-surface'}`}
            >
              By {s === 'issues' ? 'Issues' : 'Name'}
            </button>
          ))}
        </div>
      </div>

      {members.length === 0 ? (
        <div className="text-center py-12 text-text-muted">
          <FontAwesomeIcon icon={faUsersSlash} className="text-3xl mb-3 block mx-auto" />
          <p>No team members found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {members.map((member, i) => (
            <MemberCard key={member.id} member={member} index={i} onClick={() => onMemberClick(member)} />
          ))}
        </div>
      )}
    </section>
  )
}
