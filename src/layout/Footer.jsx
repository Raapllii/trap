import React, { useState, useEffect } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { ig, dm, homeUrl, shopUrl } from '../services/routes.js'
function TransmissionLogo() {
  const screen = React.useRef(null)
  const target = React.useRef(null)
  useEffect(() => {
    const canvas = screen.current,
      ctx = canvas.getContext('2d')
    const img = new Image()
    let frame,
      energy = 0,
      px = 600,
      py = 150
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    function draw() {
      const pointer = target.current
      if (pointer) {
        px = pointer.x
        py = pointer.y
        energy = 1
      } else energy *= 0.83
      ctx.clearRect(0, 0, 1200, 300)
      ctx.drawImage(img, 18, 52, 114, 46, 30, 10, 1140, 280)
      if (energy > 0.01 && !reduced) {
        ctx.save()
        ctx.beginPath()
        ctx.ellipse(px, py, 270, 90, 0, 0, Math.PI * 2)
        ctx.clip()
        for (let y = 10; y < 290; y += 5) {
          const shift =
            (Math.sin(y * 0.14 + performance.now() * 0.014) * 27 + (Math.random() - 0.5) * 48) *
            energy *
            Math.exp(-((y - py) ** 2) / 3600)
          ctx.clearRect(0, y, 1200, 5)
          ctx.drawImage(
            img,
            18,
            52 + ((y - 10) * 46) / 280,
            114,
            (5 * 46) / 280,
            30 + shift,
            y,
            1140,
            5,
          )
        }
        ctx.restore()
      }
      if (!reduced && energy > 0.01) frame = requestAnimationFrame(draw)
    }
    function start() {
      if (!frame && img.naturalWidth) draw()
    }
    function move(e) {
      if (reduced) return
      const r = canvas.getBoundingClientRect()
      target.current = {
        x: ((e.clientX - r.x) * 1200) / r.width,
        y: ((e.clientY - r.y) * 300) / r.height,
      }
      cancelAnimationFrame(frame)
      draw()
    }
    function leave() {
      target.current = null
    }
    img.onload = start
    img.src = 'logo.jpg'
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerdown', move)
    const exits = ['pointerleave', 'pointercancel', 'pointerup']
    exits.forEach((event) => canvas.addEventListener(event, leave))
    return () => {
      img.onload = null
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerdown', move)
      exits.forEach((event) => canvas.removeEventListener(event, leave))
    }
  }, [])
  return (
    <div className="tube">
      <canvas width="1200" height="300" ref={screen} role="img" aria-label="TRAP" />
    </div>
  )
}
const endInfo = {
  'How to order':
    'Choose a design and send its Instagram post to @1trap.co with your bid. Confirm availability and the final price in DM.',
  Payment:
    'TRAP lists DANA and GoPay. Confirm your order and payment details directly with @1trap.co on Instagram.',
  FAQ: 'Want a custom design? Send your idea or reference via Instagram DM. For an existing design, include the original post so the studio can check availability.',
}
export function EndCredits() {
  const root = React.useRef(null),
    dialog = React.useRef(null)
  const [live, show] = useState(false),
    [off, shutdown] = useState(false),
    [topic, setTopic] = useState('')
  useEffect(() => {
    if (!window.IntersectionObserver) {
      show(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.2) show(true)
        if (!entry.isIntersecting) shutdown(false)
      },
      { threshold: [0, 0.2] },
    )
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!off) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(
      () => {
        history.replaceState(null, '', location.pathname + location.search)
        window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' })
        document.querySelector('header .logo')?.focus({ preventScroll: true })
      },
      reduce ? 0 : 760,
    )
    const reset = setTimeout(() => shutdown(false), 2100)
    return () => {
      clearTimeout(timer)
      clearTimeout(reset)
    }
  }, [off])
  return (
    <footer ref={root} className={'credits' + (live ? ' live' : '') + (off ? ' powerOff' : '')}>
      <div className="endTop">
        <div>
          <small>Have something in mind?</small>
          <a href={dm}>
            Let’s talk. <ArrowUpRight />
          </a>
        </div>
        <div className="endLinks">
          <div>
            <small>Explore</small>
            <a href={shopUrl}>Shop all</a>
            <a href={homeUrl + '#collection'}>Latest drop</a>
            <a href={location.pathname + location.search + '#custom'}>Custom</a>
          </div>
          <div>
            <small>Connect</small>
            <a href={ig}>Instagram ↗</a>
            <a href={dm}>Send DM ↗</a>
          </div>
          <div>
            <small>Information</small>
            {Object.keys(endInfo).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTopic(t)
                  dialog.current.showModal()
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
      <TransmissionLogo />
      <div className="endBase">
        <small>© TRAP STUDIO</small>
        <small>
          <i />
          End of transmission
        </small>
        <button
          onClick={() => shutdown(true)}
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse') {
              const r = e.currentTarget.getBoundingClientRect()
              e.currentTarget.style.translate =
                (e.clientX - r.left - r.width / 2) * 0.12 +
                'px ' +
                (e.clientY - r.top - r.height / 2) * 0.15 +
                'px'
            }
          }}
          onPointerLeave={(e) => (e.currentTarget.style.translate = '')}
        >
          Back to top{' '}
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="23" pathLength="1" />
            <path d="M24 34V14M15 23L24 14 33 23" />
          </svg>
        </button>
      </div>
      <dialog ref={dialog} aria-labelledby="endTopic">
        <button aria-label="Close" onClick={() => dialog.current.close()}>
          <X />
        </button>
        <h2 id="endTopic">{topic}</h2>
        <p>{endInfo[topic]}</p>
        <a href={dm}>Message TRAP ↗</a>
      </dialog>
    </footer>
  )
}
