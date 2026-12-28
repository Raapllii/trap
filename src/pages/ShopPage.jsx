import { matchesDesign, orderDesigns } from '../data/selectors.mjs'
import { Inspection } from '../components/Inspection.jsx'
import React, { useRef, useState, useEffect } from 'react'
import { flushSync } from 'react-dom'
import { ArrowUpRight, ArrowRight, Heart, X, SlidersHorizontal, ChevronDown } from 'lucide-react'
const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
function transition(update) {
  if (!motion() || !document.startViewTransition) return update()
  const tx = document.startViewTransition(() => flushSync(update))
  tx.ready.catch(() => {})
}
function Count({ total }) {
  const [n, set] = useState(0)
  useEffect(() => {
    if (!motion()) {
      set(total)
      return
    }
    const start = performance.now()
    let frame
    function step(time) {
      const progress = Math.min(1, Math.max(0, (time - start) / 440))
      set(Math.round(n + (total - n) * progress))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [total])
  return <sup aria-label={total + ' designs'}>[{String(n).padStart(3, '0')}]</sup>
}
import { items, vibes } from '../data/catalog.js'
import { homeUrl, shopUrl } from '../services/routes.js'
import { Oval } from '../components/Marks.jsx'
import { useWishlist } from '../features/wishlist/Wishlist.jsx'
export function ShopPage() {
  const { fav, save } = useWishlist()
  const colors = ['Black', 'White']
  const [tags, setTags] = useState(() => {
    const q = new URLSearchParams(location.search)
    const values = ['vibe', 'color'].flatMap((k) => (q.get(k) || '').split(','))
    return [...vibes, ...colors].filter((v) => values.includes(v.toLowerCase()))
  })
  const [draft, edit] = useState([])
  const [size, resize] = useState(2)
  const [order, sort] = useState('Newest first')
  const [current, open] = useState(null)
  const drawer = useRef(),
    roll = useRef(),
    bar = useRef()
  const seen = useRef(new Set())
  const match = (p, t) => matchesDesign(p, t, [vibes, colors])
  const list = orderDesigns(
    items.filter((p) => match(p, tags)),
    order,
  )
  function update(action) {
    if (bar.current.getBoundingClientRect().top < 1)
      bar.current.scrollIntoView({ behavior: 'instant' })
    transition(action)
  }
  function apply(t) {
    const only = t.filter((v) => vibes.includes(v))
    const url = new URL(shopUrl, location.href)
    if (only.length) url.searchParams.set('vibe', only.join(',').toLowerCase())
    const tees = t.filter((v) => colors.includes(v))
    if (tees.length) url.searchParams.set('color', tees.join(',').toLowerCase())
    history.replaceState(null, '', url)
    update(() => setTags(t))
  }
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      let delay = 0
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const el = e.target
        if (!seen.current.has(el.dataset.code)) {
          el.style.setProperty('--lag', delay + 'ms')
          delay = (delay + 90) % 540
          seen.current.add(el.dataset.code)
        }
        el.classList.remove('latent')
        observer.unobserve(el)
      }
    })
    roll.current.querySelectorAll('.latent').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [tags, order, size])
  function bookmark(p) {
    const active = fav.includes(p.id)
    return (
      <button
        className="aSave"
        aria-pressed={active}
        aria-label={(active ? 'Unsave ' : 'Save ') + p.name}
        onClick={(e) => save(p, e.currentTarget)}
      >
        <Heart size={19} fill={active ? 'currentColor' : 'none'} />
      </button>
    )
  }

  const chosen = tags.filter((v) => vibes.includes(v))
  return (
    <main className="archive" id="collection">
      <div className="aCrumb">
        <a href={homeUrl}>Home</a> / Shop
      </div>
      <div className="aTitle">
        <h1>All designs</h1>
        <div className="aCount">
          <Count total={list.length} />
          <Oval />
        </div>
        <small>✦ Design archive</small>
      </div>
      <div className="aBar" ref={bar}>
        <div className="aVibes">
          {['All', ...vibes].map((v) => (
            <button
              key={v}
              aria-pressed={v === 'All' ? !chosen.length : chosen.includes(v)}
              onClick={() =>
                apply(v === 'All' ? [] : [v, ...tags.filter((t) => colors.includes(t))])
              }
            >
              {v}
              <Oval />
            </button>
          ))}
        </div>
        <div className="aTools">
          <button
            onClick={() => {
              edit(tags)
              drawer.current.showModal()
            }}
          >
            <SlidersHorizontal size={17} />
            Filters {tags.length ? '(' + tags.length + ')' : ''}
          </button>
          <div className="aSizes">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                aria-label={['Large grid', 'Standard grid', 'Compact grid'][n - 1]}
                aria-pressed={size === n}
                onClick={() => update(() => resize(n))}
              >
                <svg width="18" height="18" viewBox="0 0 18 18">
                  {Array.from({ length: n * n }, (_, i) => (
                    <rect
                      key={i}
                      x={((i % n) * 18) / n}
                      y={(Math.floor(i / n) * 18) / n}
                      width={18 / n - 1.6}
                      height={18 / n - 1.6}
                      fill="currentColor"
                    />
                  ))}
                </svg>
              </button>
            ))}
          </div>
          <label>
            <select
              aria-label="Sort by"
              value={order}
              onChange={(e) => {
                const v = e.target.value
                update(() => sort(v))
              }}
            >
              {['Newest first', 'Oldest first', 'Name A–Z', 'Name Z–A', 'Design code'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        </div>
      </div>
      <div ref={roll} className={'aRoll size' + size} style={{ '--cols': size }}>
        {list.map((p) => (
          <article
            key={p.id}
            data-code={p.id}
            style={{ viewTransitionName: current ? 'none' : 'trp-' + p.id }}
            className={seen.current.has(p.id) ? '' : 'latent'}
          >
            <button className="aProduct" onClick={() => open(p)}>
              <span className="aFrame">
                <img
                  style={{ viewTransitionName: current ? 'none' : 'art-' + p.id }}
                  src={p.file}
                  alt={p.color + ' T-shirt'}
                />
                <b>1 of 1</b>
                <span className="inspect" />
                <span className="quick">
                  Quick view <ArrowUpRight size={18} />
                </span>
              </span>
              <strong>{p.name}</strong>
              <small>
                TRP–{p.id} / {p.vibe}
              </small>
            </button>
            {bookmark(p)}
          </article>
        ))}
      </div>
      {!list.length && (
        <div className="aEmpty">
          No designs match these filters.<button onClick={() => apply([])}>Reset filters</button>
        </div>
      )}
      <small className="aEnd">✦　End of archive　✦</small>
      <dialog className="aDrawer" ref={drawer} aria-label="Filter designs">
        <div className="aHead">
          <h2>Filters</h2>
          <button aria-label="Close filters" onClick={() => drawer.current.close()}>
            <X />
          </button>
        </div>
        {[vibes, colors].map((group, i) => (
          <fieldset key={i}>
            <legend>{i ? 'T-shirt color' : 'Vibe'}</legend>
            {group.map((v) => (
              <label key={v}>
                <input
                  type="checkbox"
                  checked={draft.includes(v)}
                  onChange={() =>
                    edit(draft.includes(v) ? draft.filter((x) => x !== v) : [...draft, v])
                  }
                />
                {v}
              </label>
            ))}
          </fieldset>
        ))}
        <button
          className="aBlack"
          onClick={() => {
            drawer.current.close()
            apply(draft)
          }}
        >
          Show {items.filter((p) => match(p, draft)).length} designs <ArrowRight />
        </button>
        <button className="aReset" onClick={() => edit([])}>
          Reset all
        </button>
      </dialog>
      {current && <Inspection item={current} {...{ list, open, roll }} />}
    </main>
  )
}
