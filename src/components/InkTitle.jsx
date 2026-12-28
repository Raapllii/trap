import { useScrollReveal } from '../hooks/useScrollReveal.js'
import React, { useState, useEffect } from 'react'
const letterInk = {
  F: 'M23 85V15H82M23 48H70',
  E: 'M82 15H23V85H82M23 49H75',
  A: 'M17 85L50 14 83 85M27 64H73',
  T: 'M10 15H90M50 15V85',
  U: 'M22 14V70Q22 86 50 86T78 70V14',
  R: 'M22 85V15H55Q78 15 78 32T55 50H28M54 50L81 85',
  D: 'M22 85V15H52Q78 15 78 30V70Q78 85 52 85Z',
  O: 'M50 15Q22 15 22 32V68Q22 85 50 85T78 68V32Q78 15 50 15',
  P: 'M22 85V15H52Q78 15 78 34T52 54H22',
  S: 'M78 27Q76 15 50 15Q22 15 22 30C22 48 78 52 78 70Q78 85 50 85T22 72',
  H: 'M22 15V85M22 50H78M78 15V85',
  B: 'M22 85V15H52Q78 15 78 32T52 49H22M52 49Q78 49 78 67T52 85H22',
  Y: 'M18 15L50 53 82 15M50 53V85',
  V: 'M19 15L50 85 81 15',
  I: 'M50 15V85',
}
export function InkTitle({ children, onDone }) {
  const ref = React.useRef(null)
  const [phase, setPhase] = useState('pending')
  useEffect(() => {
    if (phase === 'done') onDone?.(true)
  }, [phase, onDone])
  const id = React.useId().replace(/[^a-z0-9]/gi, '')
  const visible = useScrollReveal(ref, 0.55)
  useEffect(() => {
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches)
      setPhase('done')
    else if (visible) setPhase('writing')
  }, [visible])
  return (
    <h2 className={'inkTitle ' + phase} ref={ref} aria-label={children}>
      {Array.from(children.toUpperCase(), (letter, i) => {
        if (letter === ' ') return ' '
        const key = 'ink' + id + i
        return (
          <span key={key} style={{ '--ink': 'url(#' + key + ')', '--delay': i * 65 + 'ms' }}>
            {letter}
            <svg width="0" height="0" aria-hidden="true">
              <mask id={key} maskContentUnits="objectBoundingBox">
                <path
                  transform="scale(.01)"
                  d={letterInk[letter]}
                  pathLength="1"
                  fill="none"
                  stroke="white"
                  strokeWidth={letter === 'I' ? 100 : 49}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  onAnimationEnd={() => {
                    if (i === children.length - 1) setPhase('done')
                  }}
                />
              </mask>
            </svg>
          </span>
        )
      })}
    </h2>
  )
}
