export function timeAgo(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 30) return `${days}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function getInitials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()
}

const AVATAR_COLORS = ['#5E6AD2', '#3fb950', '#d29922', '#f85149', '#58a6ff', '#bc8cff', '#db6d28', '#7ee787']

export function getColor(name: string): string {
  const hash = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

export function escapeHtml(text: string): string {
  if (!text) return ''
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }
  return text.replace(/[&<>"']/g, m => map[m])
}

export const PRIORITY_COLORS: Record<string, string> = {
  'Urgent': '#f87171', 'High': '#f97316', 'Medium': '#fbbf24', 'Low': '#60a5fa', 'No Priority': '#5a6270'
}

export const PRIORITY_ICONS: Record<string, string> = {
  'Urgent': 'circle-exclamation', 'High': 'arrow-up', 'Medium': 'minus', 'Low': 'arrow-down', 'No Priority': 'circle'
}
