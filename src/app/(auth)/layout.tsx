import { ParticlesCanvas } from '@/components/landing/particles-canvas'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <ParticlesCanvas />
      <div className="relative z-10 min-h-screen flex items-center justify-center p-8">
        {children}
      </div>
    </div>
  )
}
