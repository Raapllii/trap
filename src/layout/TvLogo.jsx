import React, { useEffect } from 'react'
import { shop, homeUrl } from '../services/routes.js'
export function TvLogo({ slide }) {
  const lastSlide = React.useRef(slide)
  React.useLayoutEffect(() => {
    if (lastSlide.current !== slide) glitch()
    lastSlide.current = slide
  }, [slide])
  const screen = React.useRef(null)
  const timer = React.useRef()
  const originalIcon = React.useRef(document.querySelector('link[rel="icon"]')?.href)
  function restoreIcon() {
    const icon = document.querySelector('link[rel="icon"]')
    if (icon && originalIcon.current) {
      icon.type = 'image/jpeg'
      icon.href = originalIcon.current
    }
  }
  useEffect(() => {
    // The storefront has no hero slide to trigger the shared logo effect.
    const shopClock = shop
      ? setInterval(() => {
          if (!document.hidden) glitch()
        }, 5000)
      : null
    return () => {
      clearInterval(shopClock)
      clearInterval(timer.current)
      restoreIcon()
    }
  }, [])
  function glitch() {
    const canvas = screen.current
    const img = canvas.previousElementSibling
    if (!img.naturalWidth || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    clearInterval(timer.current)
    const ctx = canvas.getContext('2d')
    const w = canvas.width,
      h = canvas.height
    const icon = document.querySelector('link[rel="icon"]')
    const mini = document.createElement('canvas')
    mini.width = mini.height = 64
    const miniCtx = mini.getContext('2d')
    const start = performance.now()
    function frame() {
      const t = (performance.now() - start) / 700
      ctx.clearRect(0, 0, w, h)
      if (t >= 1) {
        clearInterval(timer.current)
        restoreIcon()
        return
      }
      const power = (1 - t) ** 0.7
      ctx.drawImage(img, 0, 0, w, h)
      for (let y = 77; y < 220;) {
        const band = 3 + Math.floor(Math.random() * 16)
        const shift = Math.round((Math.random() - 0.5) * power * 42)
        ctx.drawImage(img, 0, y / 2, 150, band / 2, shift, y, w, band)
        y += band
      }
      const pixels = ctx.getImageData(0, 0, w, h)
      const snow = pixels.data
      for (let i = 0; i < snow.length; i += 4) {
        const y = Math.floor(i / (w * 4)) - 90
        const ink = Math.max(0, Math.min(1, (244 - snow[i]) / 190))
        if (!ink) continue
        const strength =
          ink * power * (Math.abs(y - 140 * t) < 9 ? 0.92 : 0.43) * (y % 4 === 0 ? 1 : 0.84)
        const gray = snow[i] * (1 - strength) + Math.random() * 255 * strength
        snow[i] = snow[i + 1] = snow[i + 2] = gray
      }
      ctx.putImageData(pixels, 0, 0)
      if (icon && miniCtx) {
        miniCtx.drawImage(canvas, 0, 0, 64, 64)
        icon.type = 'image/png'
        icon.href = mini.toDataURL('image/png')
      }
    }
    frame()
    timer.current = setInterval(frame, 55)
  }
  return (
    <a className="logo" href={shop ? homeUrl : '#'} onPointerEnter={glitch} onFocus={glitch}>
      <img src="logo.jpg" alt="TRAP" onLoad={glitch} />
      <canvas ref={screen} width="300" height="300" aria-hidden="true" />
    </a>
  )
}
