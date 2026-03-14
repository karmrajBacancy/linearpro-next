export function mapJiraPriority(priorityName: string): number {
  const map: Record<string, number> = { 'Highest': 1, 'High': 2, 'Medium': 3, 'Low': 4, 'Lowest': 4 }
  return map[priorityName] || 0
}

export function mapJiraPriorityLabel(priorityName: string): string {
  const map: Record<string, string> = { 'Highest': 'Urgent', 'High': 'High', 'Medium': 'Medium', 'Low': 'Low', 'Lowest': 'Low' }
  return map[priorityName] || 'No Priority'
}

export function mapStatusCategory(categoryKey: string): string {
  const map: Record<string, string> = { 'new': 'unstarted', 'indeterminate': 'started', 'done': 'completed', 'undefined': 'triage' }
  return map[categoryKey] || 'triage'
}

export function mapStatusCategoryColor(categoryKey: string): string {
  const map: Record<string, string> = { 'new': '#6e7681', 'indeterminate': '#d29922', 'done': '#3fb950', 'undefined': '#8b949e' }
  return map[categoryKey] || '#8b949e'
}

export function extractTextFromADF(node: any): string {
  if (!node) return ''
  if (typeof node === 'string') return node
  if (node.type === 'text') return node.text || ''
  if (node.content && Array.isArray(node.content)) {
    return node.content.map((c: any) => extractTextFromADF(c)).join('')
  }
  return ''
}
