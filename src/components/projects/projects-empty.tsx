'use client'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFolderPlus, faPlus } from '@fortawesome/free-solid-svg-icons'

export function ProjectsEmpty({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div className="text-center py-16 px-8 text-text-secondary">
      <div className="text-5xl text-text-muted mb-4">
        <FontAwesomeIcon icon={faFolderPlus} />
      </div>
      <h3 className="text-xl font-semibold text-text-primary mb-2">No projects yet</h3>
      <p className="text-sm mb-6">Create your first project to connect a Linear or JIRA workspace.</p>
      <button
        onClick={onCreateClick}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-semibold text-sm transition-colors"
      >
        <FontAwesomeIcon icon={faPlus} /> Create Project
      </button>
    </div>
  )
}
