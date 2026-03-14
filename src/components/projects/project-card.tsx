'use client'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChartLine, faPen, faTrash } from '@fortawesome/free-solid-svg-icons'
import { faJira } from '@fortawesome/free-brands-svg-icons'
import type { Project } from '@/lib/types'

interface ProjectCardProps {
  project: Project
  onClick: () => void
  onEdit: () => void
  onDelete: () => void
}

export function ProjectCard({ project, onClick, onEdit, onDelete }: ProjectCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-bg-card border border-border-default rounded-2xl p-6 cursor-pointer transition-all duration-250 hover:bg-bg-card-hover hover:border-border-light hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="flex items-center gap-2.5 text-lg font-semibold mb-1">
        {project.name}
        <span className={`inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-[6px] ${
          project.provider === 'jira'
            ? 'bg-status-blue/10 text-status-blue'
            : 'bg-primary-subtle text-primary-light'
        }`}>
          <FontAwesomeIcon icon={project.provider === 'jira' ? faJira : faChartLine} className="text-[0.6rem]" />
          {project.provider === 'jira' ? 'JIRA' : 'Linear'}
        </span>
      </div>
      {project.description && (
        <p className="text-text-secondary text-[0.82rem] mt-2 leading-relaxed">{project.description}</p>
      )}
      <div className="flex gap-2 mt-4 pt-3 border-t border-border-default">
        <button
          onClick={(e) => { e.stopPropagation(); onEdit() }}
          className="flex items-center gap-1.5 text-xs text-text-secondary border border-border-default rounded-[6px] px-3 py-1.5 hover:text-text-primary hover:border-border-light transition-colors bg-transparent"
        >
          <FontAwesomeIcon icon={faPen} className="text-[0.6rem]" /> Edit
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete() }}
          className="flex items-center gap-1.5 text-xs text-text-secondary border border-border-default rounded-[6px] px-3 py-1.5 hover:text-status-red hover:border-status-red transition-colors bg-transparent"
        >
          <FontAwesomeIcon icon={faTrash} className="text-[0.6rem]" /> Delete
        </button>
      </div>
    </div>
  )
}
