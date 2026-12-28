import React, { useState, useEffect } from 'react'
import { slides } from '../../data/catalog.js'
import { shop } from '../../services/routes.js'
export function useHero(modal) {
  const [slide, setSlide] = useState(0)
  const [rolling, roll] = useState(false)
  const [intro, setIntro] = useState(shop ? null : 'waiting')
  useEffect(() => {
    if (shop) return
    const image = new Image()
    image.src = slides[0].file
    Promise.allSettled([
      image.decode(),
      document.fonts.load('12px Anton'),
      document.fonts.load('21px "Bebas Neue"'),
    ]).then(() => {
      setIntro((current) => (current === 'waiting' ? 'drawing' : current))
    })
  }, [])
  const [previous, remember] = useState(null)
  const phase = rolling ? ' erasing' : previous !== null ? ' typing' : ''
  const pending = React.useRef(0)
  const [restart, resetTimer] = useState(0)
  const advance = React.useEffectEvent(() => changeSlide(1))
  const ready = intro !== 'waiting'
  useEffect(() => {
    if (shop || !ready || modal) return
    const timer = setInterval(() => {
      if (!document.hidden) advance()
    }, 5000)
    return () => clearInterval(timer)
  }, [ready, restart, modal])
  function manualSlide(delta) {
    resetTimer((i) => i + 1)
    changeSlide(delta)
  }
  function changeSlide(delta) {
    setIntro(null)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (delta) remember(slide)
      setSlide((i) => (i + delta + slides.length) % slides.length)
      return
    }
    pending.current += delta
    if (previous === null) roll(true)
  }
  useEffect(() => {
    if (!rolling) return
    const timer = setTimeout(() => {
      const delta = pending.current % slides.length
      pending.current = 0
      if (delta) remember(slide)
      setSlide((i) => (i + delta + slides.length) % slides.length)
      roll(false)
    }, 340)
    return () => clearTimeout(timer)
  }, [rolling, slide])
  useEffect(() => {
    if (previous === null) return
    const timer = setTimeout(() => {
      remember(null)
      if (pending.current) roll(true)
    }, 660)
    return () => clearTimeout(timer)
  }, [previous])
  return { slide, intro, setIntro, rolling, previous, phase, manualSlide }
}
