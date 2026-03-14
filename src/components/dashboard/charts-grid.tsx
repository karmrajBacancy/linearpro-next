'use client'
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import { useDashboardStore } from '@/hooks/use-dashboard-store'

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const chartTextColor = '#8b949e'
const chartGridColor = 'rgba(48, 54, 61, 0.5)'

ChartJS.defaults.color = chartTextColor
ChartJS.defaults.font.family = 'Inter'

export default function ChartsGrid() {
  const { globalStatusDist, statusColorMap, priorityDist, teamDist, memberData } = useDashboardStore()

  // Status Distribution
  const statusLabels = Object.keys(globalStatusDist)
  const statusData = Object.values(globalStatusDist)
  const statusColors = statusLabels.map(l => statusColorMap[l] || '#6e7681')

  // Priority Distribution
  const priorityOrder = ['Urgent', 'High', 'Medium', 'Low', 'No Priority']
  const pColorMap: Record<string, string> = { 'Urgent': '#f87171', 'High': '#f97316', 'Medium': '#fbbf24', 'Low': '#60a5fa', 'No Priority': '#5a6270' }
  const pLabels = priorityOrder.filter(p => priorityDist[p])
  const pData = pLabels.map(p => priorityDist[p])
  const pColors = pLabels.map(p => pColorMap[p] || '#5a6270')

  // Team Distribution
  const teamEntries = Object.entries(teamDist).sort((a, b) => b[1] - a[1])
  const teamLabels = teamEntries.map(e => e[0])
  const teamData = teamEntries.map(e => e[1])
  const teamColors = teamLabels.map((_, i) => ['#5E6AD2', '#3fb950', '#d29922', '#f85149', '#58a6ff', '#bc8cff', '#db6d28', '#7ee787'][i % 8])

  // Workload
  const sorted = [...memberData].sort((a, b) => b.issueCount - a.issueCount).slice(0, 12)
  const workloadLabels = sorted.map(m => (m.displayName || m.name).split(' ')[0])
  const workloadData = sorted.map(m => m.issueCount)

  const doughnutOptions = {
    responsive: true, maintainAspectRatio: false, cutout: '62%',
    plugins: { legend: { position: 'right' as const, labels: { padding: 12, usePointStyle: true, pointStyleWidth: 8, font: { size: 11 }, color: chartTextColor } } },
    animation: { duration: 1200 }
  }

  const barOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 } } },
      y: { grid: { color: chartGridColor }, ticks: { font: { size: 11 } } }
    },
    animation: { duration: 1200, easing: 'easeOutQuart' as const }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="bg-bg-card border border-border-default rounded-2xl p-5">
        <h3 className="text-sm font-semibold mb-4 text-text-secondary">Issue Status Distribution</h3>
        <div className="h-[250px]">
          <Doughnut data={{ labels: statusLabels, datasets: [{ data: statusData, backgroundColor: statusColors, borderWidth: 0, hoverOffset: 6 }] }} options={doughnutOptions} />
        </div>
      </div>
      <div className="bg-bg-card border border-border-default rounded-2xl p-5">
        <h3 className="text-sm font-semibold mb-4 text-text-secondary">Team Workload</h3>
        <div className="h-[250px]">
          <Bar data={{ labels: workloadLabels, datasets: [{ data: workloadData, backgroundColor: '#5E6AD2', borderRadius: 6, borderSkipped: false }] }} options={barOptions} />
        </div>
      </div>
      <div className="bg-bg-card border border-border-default rounded-2xl p-5">
        <h3 className="text-sm font-semibold mb-4 text-text-secondary">Priority Breakdown</h3>
        <div className="h-[250px]">
          <Doughnut data={{ labels: pLabels, datasets: [{ data: pData, backgroundColor: pColors, borderWidth: 0, hoverOffset: 6 }] }} options={doughnutOptions} />
        </div>
      </div>
      <div className="bg-bg-card border border-border-default rounded-2xl p-5">
        <h3 className="text-sm font-semibold mb-4 text-text-secondary">Issues by Team</h3>
        <div className="h-[250px]">
          <Bar data={{ labels: teamLabels, datasets: [{ data: teamData, backgroundColor: teamColors, borderRadius: 6, borderSkipped: false }] }} options={barOptions} />
        </div>
      </div>
    </div>
  )
}
