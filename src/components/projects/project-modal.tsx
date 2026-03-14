'use client'
import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTimes, faTag, faAlignLeft, faKey, faGlobe, faEnvelope, faServer, faCog, faChartLine, faCircleNotch, faArrowRight, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import { faJira } from '@fortawesome/free-brands-svg-icons'
import { useToast } from '@/components/ui/toast'
import type { Project } from '@/lib/types'

interface ProjectModalProps {
  isOpen: boolean
  onClose: () => void
  project?: Project | null
  onSaved: () => void
}

export function ProjectModal({ isOpen, onClose, project, onSaved }: ProjectModalProps) {
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [provider, setProvider] = useState<'linear' | 'jira'>('linear')
  const [apiKey, setApiKey] = useState('')
  const [jiraDomain, setJiraDomain] = useState('')
  const [jiraEmail, setJiraEmail] = useState('')
  const [jiraToken, setJiraToken] = useState('')
  const [jiraProxy, setJiraProxy] = useState('')
  const [showApiKey, setShowApiKey] = useState(false)
  const [showJiraToken, setShowJiraToken] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showProxy, setShowProxy] = useState(false)

  useEffect(() => {
    if (isOpen && project) {
      setName(project.name)
      setDescription(project.description || '')
      setProvider(project.provider)
      if (project.provider === 'linear') {
        setApiKey((project.credentials as any).apiKey || '')
      } else {
        setJiraDomain((project.credentials as any).jiraDomain || '')
        setJiraEmail((project.credentials as any).jiraEmail || '')
        setJiraToken((project.credentials as any).jiraToken || '')
        setJiraProxy((project.credentials as any).jiraProxyUrl || '')
      }
    } else if (isOpen) {
      setName(''); setDescription(''); setProvider('linear')
      setApiKey(''); setJiraDomain(''); setJiraEmail(''); setJiraToken(''); setJiraProxy('')
    }
    setError(''); setShowProxy(false)
  }, [isOpen, project])

  const handleSave = async () => {
    setError('')
    if (!name.trim()) { setError('Please enter a project name.'); return }

    let credentials: any
    if (provider === 'linear') {
      if (!apiKey.trim()) { setError('Please enter your Linear API key.'); return }
      credentials = { apiKey: apiKey.trim() }
    } else {
      if (!jiraDomain.trim() || !jiraEmail.trim() || !jiraToken.trim()) {
        setError('Please fill in all JIRA fields.'); return
      }
      credentials = { jiraDomain: jiraDomain.trim(), jiraEmail: jiraEmail.trim(), jiraToken: jiraToken.trim(), jiraProxyUrl: jiraProxy.trim() || null }
    }

    setLoading(true)
    try {
      // Test connection first
      const testEndpoint = provider === 'linear' ? '/api/linear/test' : '/api/jira/test'
      const testBody = provider === 'linear'
        ? { apiKey: credentials.apiKey }
        : { jiraDomain: credentials.jiraDomain, jiraEmail: credentials.jiraEmail, jiraToken: credentials.jiraToken }
      const testRes = await fetch(testEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testBody)
      })
      if (!testRes.ok) {
        const err = await testRes.json()
        throw new Error(`Connection test failed: ${err.error}`)
      }

      // Save project
      const body = { name: name.trim(), description: description.trim(), provider, credentials }
      const url = project ? `/api/projects/${project.id}` : '/api/projects'
      const method = project ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save project')
      }

      toast(project ? 'Project updated' : 'Project created', 'success')
      onSaved()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-bg-card border border-border-light rounded-2xl p-9 w-full max-w-[480px] max-h-[85vh] overflow-y-auto shadow-2xl animate-[cardEntry_0.3s_ease-out]">
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg bg-bg-surface text-text-secondary hover:text-text-primary transition-colors">
          <FontAwesomeIcon icon={faTimes} />
        </button>

        <h2 className="text-xl font-bold mb-6">{project ? 'Edit Project' : 'New Project'}</h2>

        <div className="space-y-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
              <FontAwesomeIcon icon={faTag} className="text-xs" /> Project Name
            </label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="My Team Dashboard"
              className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors" />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
              <FontAwesomeIcon icon={faAlignLeft} className="text-xs" /> Description (optional)
            </label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief description..."
              className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors" />
          </div>

          {/* Provider Toggle */}
          <div className="flex bg-bg-surface rounded-[10px] p-1 border border-border-default">
            <button onClick={() => setProvider('linear')}
              className={`flex-1 py-2.5 px-4 text-sm font-medium rounded-[6px] flex items-center justify-center gap-2 transition-all ${provider === 'linear' ? 'bg-primary text-white shadow-[0_2px_8px_rgba(94,106,210,0.3)]' : 'text-text-secondary hover:text-text-primary'}`}>
              <FontAwesomeIcon icon={faChartLine} className="text-sm" /> Linear
            </button>
            <button onClick={() => setProvider('jira')}
              className={`flex-1 py-2.5 px-4 text-sm font-medium rounded-[6px] flex items-center justify-center gap-2 transition-all ${provider === 'jira' ? 'bg-primary text-white shadow-[0_2px_8px_rgba(94,106,210,0.3)]' : 'text-text-secondary hover:text-text-primary'}`}>
              <FontAwesomeIcon icon={faJira} className="text-sm" /> JIRA
            </button>
          </div>

          {/* Linear Fields */}
          {provider === 'linear' && (
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                <FontAwesomeIcon icon={faKey} className="text-xs" /> Linear API Key
              </label>
              <div className="relative">
                <input type={showApiKey ? 'text' : 'password'} value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="lin_api_xxxxxxxxxxxxxxxxxx"
                  className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors pr-12" />
                <button type="button" onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors">
                  <FontAwesomeIcon icon={showApiKey ? faEyeSlash : faEye} />
                </button>
              </div>
            </div>
          )}

          {/* JIRA Fields */}
          {provider === 'jira' && (
            <>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <FontAwesomeIcon icon={faGlobe} className="text-xs" /> JIRA Domain
                </label>
                <input type="text" value={jiraDomain} onChange={e => setJiraDomain(e.target.value)} placeholder="your-company.atlassian.net"
                  className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors" />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <FontAwesomeIcon icon={faEnvelope} className="text-xs" /> Email
                </label>
                <input type="email" value={jiraEmail} onChange={e => setJiraEmail(e.target.value)} placeholder="you@company.com"
                  className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors" />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <FontAwesomeIcon icon={faKey} className="text-xs" /> API Token
                </label>
                <div className="relative">
                  <input type={showJiraToken ? 'text' : 'password'} value={jiraToken} onChange={e => setJiraToken(e.target.value)} placeholder="Your Atlassian API token"
                    className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors pr-12" />
                  <button type="button" onClick={() => setShowJiraToken(!showJiraToken)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors">
                    <FontAwesomeIcon icon={showJiraToken ? faEyeSlash : faEye} />
                  </button>
                </div>
              </div>
              <details open={showProxy}>
                <summary onClick={(e) => { e.preventDefault(); setShowProxy(!showProxy) }}
                  className="text-text-muted text-xs cursor-pointer py-1 flex items-center gap-1.5 hover:text-text-secondary transition-colors">
                  <FontAwesomeIcon icon={faCog} className="text-[0.6rem]" /> Advanced — CORS Proxy (not needed with server-side routing)
                </summary>
                {showProxy && (
                  <div className="mt-3">
                    <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                      <FontAwesomeIcon icon={faServer} className="text-xs" /> Proxy URL (optional)
                    </label>
                    <input type="text" value={jiraProxy} onChange={e => setJiraProxy(e.target.value)} placeholder="http://localhost:8080"
                      className="w-full px-4 py-3 rounded-xl bg-bg-surface border border-border-default text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors" />
                  </div>
                )}
              </details>
            </>
          )}

          <button onClick={handleSave} disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors disabled:opacity-50 mt-2">
            {loading ? <FontAwesomeIcon icon={faCircleNotch} className="animate-spin" /> : <>Test Connection &amp; Save <FontAwesomeIcon icon={faArrowRight} className="text-sm" /></>}
          </button>

          {error && (
            <div className="p-3 rounded-xl bg-status-red/10 border border-status-red/20 text-status-red text-sm">{error}</div>
          )}
        </div>
      </div>
    </div>
  )
}
