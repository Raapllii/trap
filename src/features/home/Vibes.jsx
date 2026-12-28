import React, { useState, useEffect } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { vibeCovers } from '../../data/catalog.js'
import { InkTitle } from '../../components/InkTitle.jsx'
import { vibeUrl } from '../../services/routes.js'
function VibeTile({ item, active, advance }) {
  const ref = React.useRef(null)
  const label = React.useRef(null)
  const noise = React.useRef(null)
  const frame = React.useRef(0)
  const name = item.vibe.toUpperCase()
  function play(hover = false) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const card = ref.current,
      canvas = noise.current,
      ctx = canvas.getContext('2d')
    const pixels = ctx.createImageData(canvas.width, canvas.height)
    const start = performance.now()
    let last = -100
    cancelAnimationFrame(frame.current)
    function tick(now) {
      const t = Math.min(1, (now - start) / (hover ? 290 : 820))
      if (t >= 1) {
        canvas.style.opacity = '0'
        label.current.textContent = name
        card.classList.add('tuned')
        if (!hover) advance((n) => Math.min(n + 1, 4))
        return
      }
      frame.current = requestAnimationFrame(tick)
      if (now - last < 48) return
      last = now
      const data = pixels.data
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * 220
        data[i] = data[i + 1] = data[i + 2] = v
        data[i + 3] = 255
      }
      ctx.putImageData(pixels, 0, 0)
      canvas.style.opacity = hover ? 0.32 * (1 - t) : Math.min(0.78, 1.1 * (1 - t))
      if (!hover) {
        const count = Math.floor(Math.max(0, (t - 0.35) / 0.6) * name.length)
        label.current.textContent = Array.from(name, (c, i) =>
          i < count ? c : 'X#7/0+%8'[Math.floor(Math.random() * 8)],
        ).join('')
      }
    }
    frame.current = requestAnimationFrame(tick)
  }
  useEffect(() => {
    if (active) play()
    return () => cancelAnimationFrame(frame.current)
  }, [active])
  return (
    <a
      ref={ref}
      className={'vibeCard ' + (active ? 'signal' : 'standby')}
      aria-label={item.vibe}
      href={vibeUrl(item.vibe)}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' && e.currentTarget.classList.contains('tuned')) play(true)
      }}
    >
      <img src={item.file} alt="" />
      <canvas aria-hidden="true" width="240" height="160" ref={noise} />
      <strong ref={label}>{name}</strong>
      <ArrowUpRight />
    </a>
  )
}
export function VibeSection() {
  const [written, finish] = useState(false)
  const [step, next] = useState(0)
  const group = React.useRef(null)
  useEffect(() => {
    if (!written) return
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      next(4)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      next(1)
    })
    observer.observe(group.current)
    return () => observer.disconnect()
  }, [written])
  return (
    <section className="vibes">
      <InkTitle onDone={finish}>Shop by Vibe</InkTitle>
      <div className="vibeGrid" ref={group}>
        {vibeCovers.map((item, index) => (
          <VibeTile key={item.id} item={item} active={step > [0, 2, 3, 1][index]} advance={next} />
        ))}
      </div>
    </section>
  )
}
