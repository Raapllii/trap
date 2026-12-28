import { SavedToast } from '../features/wishlist/SavedToast.jsx'
import React, { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Heart, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useWishlist } from '../features/wishlist/Wishlist.jsx'
import { dm } from '../services/routes.js'

const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const pad = (n) => String(n).padStart(2, '0')
export function Inspection({ item, list, open, roll, frameSelector = '.aFrame' }) {
  const { fav, save } = useWishlist()
  const productFrame = () =>
    roll.current.querySelector('[data-code="' + item.id + '"] ' + frameSelector)
  const dialog = useRef(),
    stage = useRef(),
    image = useRef(),
    lens = useRef(),
    info = useRef()
  const source = useRef(),
    flight = useRef(),
    closing = useRef(false),
    gesture = useRef({}),
    tap = useRef(0)
  const [zoom, setZoom] = useState(1),
    [film, setFilm] = useState(null),
    [toast, setToast] = useState(null)
  const index = list.indexOf(item),
    saved = fav.includes(item.id)
  function expand(reverse) {
    const el = image.current,
      box = el.getBoundingClientRect()
    const card = productFrame()
    const dest = card?.getBoundingClientRect()
    const from = dest && dest.bottom > 0 && dest.top < innerHeight ? dest : source.current
    if (!motion() || !from || !box.width) return
    const ghost = el.cloneNode()
    ghost.className = 'ivGhost'
    dialog.current.append(ghost)
    const rect = (r) => ({
      left: r.left + 'px',
      top: r.top + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
    })
    el.style.visibility = 'hidden'
    ghost.style.visibility = 'visible'
    const anim = ghost.animate([rect(from), rect(box)], {
      duration: reverse ? 390 : 550,
      easing: 'cubic-bezier(.21,.76,.24,1)',
      direction: reverse ? 'reverse' : 'normal',
      fill: 'both',
    })
    flight.current = anim
    const clear = () => {
      ghost.remove()
      el.style.visibility = ''
      flight.current = null
    }
    anim.oncancel = clear
    anim.onfinish = () => {
      clear()
      if (reverse) finish()
    }
    return anim
  }
  useLayoutEffect(() => {
    source.current = productFrame().getBoundingClientRect()
    dialog.current.showModal()
    expand(false)
    return () => flight.current?.cancel()
  }, [])
  function finish() {
    dialog.current.close()
    open(null)
  }
  function close() {
    if (closing.current) return
    closing.current = true
    flight.current?.finish()
    dialog.current.classList.add('ivClosing')
    if (!expand(true)) finish()
  }
  function change(dir) {
    if (list.length < 2 || closing.current) return
    flight.current?.finish()
    setFilm({ old: item, dir })
    setZoom(1)
    tap.current = 0
    info.current.scrollTop = 0
    open(list[(index + dir + list.length) % list.length])
  }
  function point(x, y) {
    const r = stage.current.getBoundingClientRect()
    const fx = clamp((x - r.left) / r.width, 0, 1),
      fy = clamp((y - r.top) / r.height, 0, 1)
    stage.current.style.setProperty('--ox', 100 * fx + '%')
    stage.current.style.setProperty('--oy', 100 * fy + '%')
    return { r, fx, fy }
  }
  function inspect(e) {
    if (e.pointerType !== 'mouse') return
    if (zoom > 1) {
      point(e.clientX, e.clientY)
      return
    }
    const { r, fx, fy } = point(e.clientX, e.clientY)
    const loupe = lens.current
    const d = Math.min(210, r.width * 0.48, r.height * 0.48)
    const x = clamp(fx * r.width - d / 2, 0, r.width - d),
      y = clamp(fy * r.height - d / 2, 0, r.height - d)
    Object.assign(loupe.style, {
      display: 'block',
      width: d + 'px',
      height: d + 'px',
      left: x + 'px',
      top: y + 'px',
      backgroundSize: r.width * 2.5 + 'px ' + r.height * 2.5 + 'px',
      backgroundPosition: d / 2 - fx * r.width * 2.5 + 'px ' + (d / 2 - fy * r.height * 2.5) + 'px',
    })
    loupe.dataset.xy =
      'X ' +
      Math.round(fx * image.current.naturalWidth) +
      '  Y ' +
      Math.round(fy * image.current.naturalHeight)
  }
  function toggle() {
    lens.current.style.display = 'none'
    setZoom(zoom > 1 ? 1 : 2.5)
  }
  function start(e) {
    const [a, b] = e.touches
    const g = (gesture.current = { x: a.clientX, y: a.clientY, z: zoom })
    if (b) {
      g.dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
      point((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2)
    }
  }
  function move(e) {
    const [a, b] = e.touches,
      g = gesture.current
    if (b && g.dist)
      setZoom(
        clamp((g.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)) / g.dist, 1, 3),
      )
    else if (zoom > 1 && !g.dist) point(a.clientX, a.clientY)
  }
  function end(e) {
    const g = gesture.current,
      a = e.changedTouches[0]
    if (g.dist || e.touches.length) return
    const dx = a.clientX - g.x,
      dy = a.clientY - g.y
    if (Math.hypot(dx, dy) < 12) {
      if (performance.now() - tap.current < 320 && tap.current) {
        point(a.clientX, a.clientY)
        toggle()
        tap.current = 0
      } else tap.current = performance.now()
    } else if (zoom === 1) {
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) change(dx < 0 ? 1 : -1)
      else if (dy > 85) close()
    }
  }
  return (
    <dialog
      className="iv"
      ref={dialog}
      aria-label="Artwork inspection"
      onCancel={(e) => {
        e.preventDefault()
        if (zoom > 1) setZoom(1)
        else close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') change(-1)
        if (e.key === 'ArrowRight') change(1)
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className={zoom > 1 ? 'ivPanel ivMagnified' : 'ivPanel'}>
        <div className="ivTop">
          <small>
            <i /> TRAP / Design archive
          </small>
          <small aria-live="polite">
            {pad(index + 1)} / {pad(list.length)}
          </small>
          <button aria-label="Close preview" onClick={close}>
            <X />
          </button>
        </div>
        <div className="ivBody" ref={info}>
          <div className="ivPhoto">
            <div
              className="ivStage"
              ref={stage}
              style={{ '--mag': zoom, '--dir': film?.dir || 1 }}
              onPointerMove={inspect}
              onPointerLeave={() => (lens.current.style.display = 'none')}
              onPointerDown={(e) => {
                if (e.pointerType === 'mouse') {
                  point(e.clientX, e.clientY)
                  toggle()
                }
              }}
              onTouchStart={start}
              onTouchMove={move}
              onTouchEnd={end}
            >
              {film && <img className="ivOld" key={'prev' + item.id} src={film.old.file} alt="" />}
              <img
                className={film ? 'ivNew' : ''}
                key={item.id}
                ref={image}
                src={item.file}
                alt={item.name + ' — ' + item.color + ' T-shirt'}
                draggable="false"
                onAnimationEnd={() => setFilm(null)}
              />
              <div
                className="ivLens"
                ref={lens}
                style={{ backgroundImage: 'url(' + item.file + ')' }}
              />
              <div className="ivMarks" />
            </div>
            <button
              className="ivZoom"
              onClick={() => {
                stage.current.style.setProperty('--ox', '50%')
                stage.current.style.setProperty('--oy', '50%')
                toggle()
              }}
            >
              {zoom === 1 ? <ZoomIn size={17} /> : <ZoomOut size={17} />}{' '}
              {zoom === 1 ? 'Zoom' : 'Reset'}
            </button>
          </div>
          <div className="ivInfo" key={item.id}>
            <small>
              TRP–{item.id}　/　{item.vibe}
            </small>
            <h2>{item.name}</h2>
            <strong>✦ Exclusive 1 of 1</strong>
            <dl>
              {[
                ['Design type', 'Premade'],
                ['T-shirt color', item.color],
                ['Category', item.vibe],
              ].map(([key, value], i) => (
                <div key={key} style={{ '--row': i }}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p>Send the original post with your bid to confirm availability.</p>
            <details>
              <summary>How to purchase</summary>
              <p>
                Message @1trap.co with the post and your offer. Confirm the final price and payment
                details in DM.
              </p>
            </details>
            <details>
              <summary>Payment method</summary>
              <p>DANA / GoPay</p>
            </details>
            <details>
              <summary>Original caption</summary>
              <p>{item.caption}</p>
            </details>
            <a href={item.url}>
              Original Instagram post <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <div className="ivActions">
          <a
            href={dm}
            className="ivBid"
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' && motion()) {
                const r = e.currentTarget.getBoundingClientRect()
                e.currentTarget.style.translate =
                  (e.clientX - r.left - r.width / 2) * 0.035 + 'px 0'
              }
            }}
            onPointerLeave={(e) => (e.currentTarget.style.translate = '')}
          >
            Place a bid <ArrowUpRight />
          </a>
          <button
            aria-label="Save design"
            aria-pressed={saved}
            onClick={(e) => {
              save(item, e.currentTarget, { dialog: dialog.current, image: image.current })
              setToast({ product: item, removed: saved })
            }}
          >
            <Heart fill={saved ? 'currentColor' : 'none'} />
            <span>{saved ? 'Saved' : 'Save design'}</span>
          </button>
          <SavedToast event={toast} clear={setToast} save={save} fav={fav} />
        </div>
        <div className="ivFoot">
          <button
            disabled={list.length === 1}
            aria-label="Previous design"
            onClick={() => change(-1)}
          >
            <ArrowLeft size={18} />
            Previous
          </button>
          <b aria-hidden="true" />
          <button disabled={list.length === 1} aria-label="Next design" onClick={() => change(1)}>
            Next
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </dialog>
  )
}
