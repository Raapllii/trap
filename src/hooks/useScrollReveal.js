import { useEffect, useState } from 'react'
// A section stays visible after its first entry, even when scrolling back.
export function useScrollReveal(ref, threshold = 0) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setSeen(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= threshold)) {
          observer.disconnect()
          setSeen(true)
        }
      },
      { threshold },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, threshold])
  return seen
}
