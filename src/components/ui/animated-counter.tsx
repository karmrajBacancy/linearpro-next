'use client'
import { useEffect, useRef, useState } from 'react'

export function AnimatedCounter({ target }: { target: number }) {
  const [display, setDisplay] = useState(0)
  const rafRef = useRef<number>(null)

  useEffect(() => {
    const duration = 1200
    const start = performance.now()
    const initial = 0

    function update(now: number) {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(initial + (target - initial) * eased))
      if (progress < 1) rafRef.current = requestAnimationFrame(update)
    }

    rafRef.current = requestAnimationFrame(update)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [target])

  return <>{display}</>
}
