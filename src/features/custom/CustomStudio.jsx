import React, { useState } from 'react'
import { collection } from '../../data/catalog.js'
import { dm } from '../../services/routes.js'
import { NavIcon } from '../../components/Marks.jsx'
export function CustomStudio() {
  const box = React.useRef(null)
  const [mode, setMode] = useState('idle')
  const [pos, setPos] = useState(50)
  React.useLayoutEffect(() => {
    if (location.hash === '#custom') box.current.scrollIntoView()
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMode('ready')
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.45) {
          observer.disconnect()
          Promise.allSettled(
            [...box.current.querySelectorAll('img')].map((img) => img.decode()),
          ).then(() => setMode((s) => (s === 'idle' ? 'printing' : s)))
        }
      },
      { threshold: 0.45 },
    )
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])
  return (
    <section ref={box} id="custom" className={'studio ' + mode}>
      <div className="studioHead">
        <small>
          <i /> TRAP STUDIO　/　CUSTOM 001
        </small>
        <h2>
          Custom
          <br />
          <span>
            Reworked
            <svg viewBox="0 0 370 42" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength="1" d="M4 33Q137 1 364 9L41 37Q173 17 302 26" />
            </svg>
          </span>
        </h2>
      </div>
      <div className="proof">
        <div className="press" style={{ '--split': pos + '%' }}>
          <img src="blank.jpg" alt="Blank black T-shirt mockup" />
          <img
            className="printed"
            src={collection(['03'])[0].file}
            alt="Fallen Angel print"
            onAnimationEnd={(e) => {
              if (e.animationName === 'inkPass') setMode('ready')
            }}
          />
          <div className="blade" />
          <div className="proofLabels">
            <b>Before</b>
            <b>After</b>
          </div>
          <div className="divider">
            <span>↔</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={pos}
            aria-label="Compare blank and printed T-shirt"
            aria-valuetext={pos + '% blank, ' + (100 - pos) + '% printed'}
            onPointerDown={() => setMode('ready')}
            onChange={(e) => {
              setMode('ready')
              setPos(+e.target.value)
            }}
          />
        </div>
        <small>↔　Drag to compare</small>
      </div>
      <div className="studioInfo">
        <strong>Your vision. Our distortion.</strong>
        <p>Send us your idea or a reference. We’ll turn it into a one-of-one T-shirt graphic.</p>
        <a
          href={dm}
          className="cta"
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse') {
              const r = e.currentTarget.getBoundingClientRect()
              e.currentTarget.style.translate =
                (e.clientX - r.left - r.width / 2) * 0.07 +
                'px ' +
                (e.clientY - r.top - r.height / 2) * 0.15 +
                'px'
            }
          }}
          onPointerLeave={(e) => (e.currentTarget.style.translate = '')}
        >
          Request custom <NavIcon type="arrow" />
        </a>
      </div>
      <div className="process">
        <small>01 / Concept</small>
        <small>02 / Design</small>
        <small>03 / Delivery</small>
        <b aria-hidden="true" />
      </div>
    </section>
  )
}
