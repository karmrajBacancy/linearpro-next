'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFolderOpen, faPlus, faSignOutAlt } from '@fortawesome/free-solid-svg-icons'
import { ProjectCard } from '@/components/projects/project-card'
import { ProjectsEmpty } from '@/components/projects/projects-empty'
import { ProjectModal } from '@/components/projects/project-modal'
import { useToast } from '@/components/ui/toast'
import type { Project } from '@/lib/types'

export default function ProjectsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editProject, setEditProject] = useState<Project | null>(null)
  const [userName, setUserName] = useState('')

  const fetchProjects = useCallback(async () => {
    const res = await fetch('/api/projects')
    if (res.ok) {
      const data = await res.json()
      setProjects(data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchProjects()
    // Get user name
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserName(user?.user_metadata?.full_name || user?.email || '')
    })
  }, [fetchProjects])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const handleDelete = async (project: Project) => {
    if (!confirm(`Delete project "${project.name}"? This cannot be undone.`)) return
    const res = await fetch(`/api/projects/${project.id}`, { method: 'DELETE' })
    if (res.ok) {
      toast('Project deleted', 'info')
      fetchProjects()
    }
  }

  const handleEdit = (project: Project) => {
    setEditProject(project)
    setModalOpen(true)
  }

  const handleNewProject = () => {
    setEditProject(null)
    setModalOpen(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-[spin_1s_linear_infinite]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Top Nav */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-3 bg-bg-card/80 backdrop-blur-xl border-b border-border-default">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="DashboardPro" className="w-7 h-7 rounded-[6px]" />
          <span className="text-sm font-medium">Dashboard<strong>Pro</strong></span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-text-secondary text-sm font-medium">Hi, {userName}</span>
          <button onClick={handleLogout} className="w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-status-red hover:bg-bg-surface transition-colors" title="Logout">
            <FontAwesomeIcon icon={faSignOutAlt} />
          </button>
        </div>
      </nav>

      {/* Projects Section */}
      <section className="max-w-[1100px] mx-auto px-8 py-8 pb-16">
        <div className="flex items-center justify-between mb-7">
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <FontAwesomeIcon icon={faFolderOpen} className="text-primary-light" />
            Your Projects
          </h2>
          {projects.length > 0 && (
            <button onClick={handleNewProject} className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-semibold text-sm transition-colors">
              <FontAwesomeIcon icon={faPlus} /> New Project
            </button>
          )}
        </div>

        {projects.length === 0 ? (
          <ProjectsEmpty onCreateClick={handleNewProject} />
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5">
            {projects.map(p => (
              <ProjectCard
                key={p.id}
                project={p}
                onClick={() => router.push(`/dashboard/${p.id}`)}
                onEdit={() => handleEdit(p)}
                onDelete={() => handleDelete(p)}
              />
            ))}
          </div>
        )}
      </section>

      <ProjectModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        project={editProject}
        onSaved={fetchProjects}
      />
    </div>
  )
}
