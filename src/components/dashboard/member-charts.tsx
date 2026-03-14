'use client'
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import type { Issue } from '@/lib/types'

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

interface MemberChartsProps {
  issues: Issue[]
  statusBreakdown: Record<string, number>
  statusColors: Record<string, string>
}

export default function MemberCharts({ issues, statusBreakdown, statusColors }: MemberChartsProps) {
  if (issues.length === 0) return null

  const sLabels = Object.keys(statusBreakdown)
  const sData = Object.values(statusBreakdown)
  const sColors = sLabels.map(l => statusColors[l] || '#6e7681')

  const priorityOrder = ['Urgent', 'High', 'Medium', 'Low', 'No Priority']
  const pColorMap: Record<string, string> = { 'Urgent': '#f87171', 'High': '#f97316', 'Medium': '#fbbf24', 'Low': '#60a5fa', 'No Priority': '#5a6270' }
  const pDist: Record<string, number> = {}
  issues.forEach(i => { const l = i.priorityLabel || 'No Priority'; pDist[l] = (pDist[l] || 0) + 1 })
  const pLabels = priorityOrder.filter(p => pDist[p])
  const pData = pLabels.map(p => pDist[p])
  const pColors = pLabels.map(p => pColorMap[p] || '#5a6270')

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-bg-surface rounded-xl p-4">
        <h4 className="text-xs font-semibold text-text-secondary mb-3">Status Breakdown</h4>
        <div className="h-[180px]">
          <Doughnut
            data={{ labels: sLabels, datasets: [{ data: sData, backgroundColor: sColors, borderWidth: 0, hoverOffset: 6 }] }}
            options={{ responsive: true, maintainAspectRatio: false, cutout: '58%', plugins: { legend: { position: 'right', labels: { padding: 10, usePointStyle: true, pointStyleWidth: 8, font: { size: 11 }, color: '#8b949e' } } }, animation: { duration: 800 } }}
          />
        </div>
      </div>
      <div className="bg-bg-surface rounded-xl p-4">
        <h4 className="text-xs font-semibold text-text-secondary mb-3">Priority Distribution</h4>
        <div className="h-[180px]">
          <Bar
            data={{ labels: pLabels, datasets: [{ data: pData, backgroundColor: pColors, borderRadius: 6, borderSkipped: false }] }}
            options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { font: { size: 11 } } }, y: { grid: { color: 'rgba(48,54,61,0.5)' }, ticks: { font: { size: 11 }, stepSize: 1 } } }, animation: { duration: 800, easing: 'easeOutQuart' } }}
          />
        </div>
      </div>
    </div>
  )
}
