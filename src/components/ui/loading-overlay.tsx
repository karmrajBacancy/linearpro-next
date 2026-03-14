'use client'

export function LoadingOverlay({ show, text }: { show: boolean; text: string }) {
  if (!show) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-dark/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-3 border-primary/20 border-t-primary rounded-full animate-[spin_1s_linear_infinite]" />
        <p className="text-text-secondary text-sm">{text || 'Loading...'}</p>
      </div>
    </div>
  )
}
