'use client'
import dynamic from 'next/dynamic'

const ChartsGrid = dynamic(() => import('./charts-grid'), { ssr: false })

export function ChartsSection() {
  return (
    <section className="px-6 py-4">
      <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
        <span className="text-primary-light">📊</span> Analytics
      </h2>
      <ChartsGrid />
    </section>
  )
}
