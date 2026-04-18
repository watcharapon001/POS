'use client'

import { useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

export default function NavigationLoader() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    // Reset on route change complete
    setLoading(false)
    setProgress(100)
    const t = setTimeout(() => setProgress(0), 300)
    return () => clearTimeout(t)
  }, [pathname, searchParams])

  // Intercept clicks on links to show loading
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest('a')
      if (anchor && anchor.href && anchor.href.startsWith(window.location.origin)) {
        const targetUrl = new URL(anchor.href)
        const currentUrl = new URL(window.location.href)
        if (targetUrl.pathname !== currentUrl.pathname || targetUrl.search !== currentUrl.search) {
          setLoading(true)
          setProgress(30)
          // Animate progress
          const i1 = setTimeout(() => setProgress(60), 200)
          const i2 = setTimeout(() => setProgress(80), 600)
          return () => { clearTimeout(i1); clearTimeout(i2) }
        }
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  if (!loading && progress === 0) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-[9998] h-1">
      <div
        className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-r-full shadow-lg shadow-indigo-300/50 transition-all ease-out"
        style={{
          width: `${progress}%`,
          transitionDuration: loading ? '800ms' : '200ms',
          opacity: progress === 100 ? 0 : 1
        }}
      />
    </div>
  )
}
