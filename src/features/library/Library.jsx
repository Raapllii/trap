import { searchDesigns } from '../../data/selectors.mjs'
import { ToastProgress } from '../wishlist/SavedToast.jsx'
import React, { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { Heart, Search, X, ArrowUpRight, ArrowRight, Clock3 } from 'lucide-react'
import { readList, writeList } from '../../services/storage.js'
import { useWishlist } from '../wishlist/Wishlist.jsx'
import { items, featured, vibes } from '../../data/catalog.js'
import { shopUrl } from '../../services/routes.js'
import { Oval } from '../../components/Marks.jsx'
const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
const pad = (n) => String(n).padStart(2, '0')
function Hint() {
  const [hint, set] = useState('SEARCH DESIGNS')
  useEffect(() => {
    if (!motion()) return
    const terms = ['SEARCH DESIGNS', 'SEARCH GRUNGE', 'SEARCH GOTH', 'SEARCH BY CODE']
    let i = 0,
      n = terms[0].length,
      back = true,
      t
    function tick() {
      n += back ? -1 : 1
      set(terms[i].slice(0, n))
      if (n === 0) {
        i = (i + 1) % terms.length
        back = false
      } else if (n === terms[i].length) back = true
      t = setTimeout(tick, n === terms[i].length ? 1700 : back ? 45 : 95)
    }
    t = setTimeout(tick, 1800)
    return () => clearTimeout(t)
  }, [])
  return (
    <span aria-hidden="true" className="libHint">
      {hint}
      <b>_</b>
    </span>
  )
}
function Mark({ text, q }) {
  const at = text.toLowerCase().indexOf(q.toLowerCase())
  return !q || at < 0 ? (
    text
  ) : (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  )
}
function Counter({ n }) {
  const [value, set] = useState(0)
  useEffect(() => {
    if (!motion()) {
      set(n)
      return
    }
    let frame,
      start = performance.now()
    function draw(now) {
      const f = Math.min(1, Math.max(0, (now - start) / 270))
      set(Math.round(value + (n - value) * f))
      if (f < 1) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [n])
  return <span aria-label={n + ' designs'}>[{pad(value)}]</span>
}
export function Library({
  mode,
  setModal,
  query,
  setQuery,
  inspection,
  setInspection,
  resultGrid,
}) {
  const { fav, save } = useWishlist()
  const saved = mode === 'Saved',
    q = query.trim()
  const [history, recent] = useState(() => readList('trapRecent'))
  const [notice, notify] = useState(null),
    [exit, leave] = useState(false)
  const overlay = useRef(),
    input = useRef(),
    bucket = useRef(),
    swipe = useRef(),
    previous = useRef(new Map()),
    scroll = useRef()
  const results =
    inspection?.list ??
    (saved ? items.filter((p) => fav.includes(p.id)) : !q ? featured : searchDesigns(items, q))
  function store(list) {
    recent(list)
    writeList('trapRecent', list)
  }
  function remember(value = q) {
    if (!saved && value.trim())
      store(
        [
          value.trim(),
          ...history.filter((x) => x.toLowerCase() !== value.trim().toLowerCase()),
        ].slice(0, 5),
      )
  }
  function close() {
    if (exit || inspection) return
    leave(true)
  }
  useLayoutEffect(() => {
    const el = overlay.current
    el.showModal()
    return () => el.close()
  }, [])
  useLayoutEffect(() => {
    if (!saved) input.current?.focus({ preventScroll: true })
    scroll.current.scrollTop = 0
  }, [saved])
  useEffect(() => {
    if (!exit) return
    const id = setTimeout(() => setModal(null), motion() ? 330 : 0)
    return () => clearTimeout(id)
  }, [exit])
  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => notify(null), 5000)
    return () => clearTimeout(id)
  }, [notice])
  useLayoutEffect(() => {
    const next = new Map()
    for (const el of resultGrid.current.querySelectorAll('article')) {
      const r = el.getBoundingClientRect(),
        old = previous.current.get(el.dataset.code)
      next.set(el.dataset.code, r)
      if (motion() && old && (old.left !== r.left || old.top !== r.top))
        el.animate(
          [
            { transform: 'translate(' + (old.left - r.left) + 'px,' + (old.top - r.top) + 'px)' },
            { transform: 'none' },
          ],
          { duration: 330, easing: 'ease-out' },
        )
    }
    previous.current = next
  }, [mode, query, fav])
  function toggle(p, el) {
    const removing = fav.includes(p.id)
    if (!removing && motion() && bucket.current) {
      const from = el.querySelector('img').getBoundingClientRect(),
        to = bucket.current.getBoundingClientRect()
      const ghost = document.createElement('img')
      ghost.src = p.file
      Object.assign(ghost.style, {
        position: 'fixed',
        width: '54px',
        height: '72px',
        objectFit: 'cover',
        zIndex: 12,
        pointerEvents: 'none',
        left: from.left + from.width / 2 - 27 + 'px',
        top: from.top + from.height / 2 - 36 + 'px',
      })
      overlay.current.append(ghost)
      const x = to.left + to.width / 2 - from.left - from.width / 2,
        y = to.top + to.height / 2 - from.top - from.height / 2
      ghost.animate(
        [
          { transform: 'scale(1.3)' },
          { transform: 'translate(' + x + 'px,' + y + 'px) scale(.1) rotate(14deg)' },
        ],
        { duration: 500, easing: 'ease-in-out' },
      ).onfinish = () => ghost.remove()
    }
    if (saved && removing && motion()) {
      const rect = el.getBoundingClientRect(),
        ghost = el.cloneNode(true)
      ghost.setAttribute('inert', '')
      Object.assign(ghost.style, {
        position: 'fixed',
        left: rect.left + 'px',
        top: rect.top + 'px',
        width: rect.width + 'px',
        pointerEvents: 'none',
        animation: 'none',
        background: '#f5f3ee',
        zIndex: 8,
      })
      overlay.current.append(ghost)
      ghost.animate(
        [{ opacity: 1 }, { opacity: 0, filter: 'grayscale(1)', transform: 'translateX(-90%)' }],
        260,
      ).onfinish = () => ghost.remove()
    }
    save(p)
    notify({ p, removing, started: performance.now() })
  }
  function switchMode() {
    notify(null)
    setModal(saved ? 'Search' : 'Saved')
  }
  return (
    <dialog
      ref={overlay}
      aria-label={saved ? 'Saved designs' : 'Archive search'}
      className={'lib ' + (saved ? 'shelf' : 'scanner') + (exit ? ' libExit' : '')}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === overlay.current) close()
      }}
    >
      <div className="libShell">
        <div className="libTop">
          {saved ? (
            <button aria-label="Search designs" onClick={switchMode}>
              <Search size={19} />
              Search
            </button>
          ) : (
            <small>
              <i /> TRAP / Archive search
            </small>
          )}
          {!saved && (
            <button
              className="libBucket"
              ref={bucket}
              aria-label="Open wishlist"
              onClick={switchMode}
            >
              <Heart key={fav.length} size={21} />
              {pad(fav.length)}
            </button>
          )}
          <button className="libClose" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <div ref={scroll} className="libScroll">
          {saved ? (
            <div className="libTitle">
              <h2>Saved designs</h2>
              <div>
                <Counter n={fav.length} />
                <Oval />
              </div>
              <small>Your personal archive</small>
            </div>
          ) : (
            <>
              <form
                className="libForm"
                onSubmit={(e) => {
                  e.preventDefault()
                  remember()
                  input.current.blur()
                }}
              >
                {!query && <Hint />}
                <input
                  placeholder=" "
                  autoComplete="off"
                  ref={input}
                  aria-label="Search designs, code or vibe"
                  maxLength={60}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  enterKeyHint="search"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery('')
                      input.current.focus()
                    }}
                  >
                    <X />
                  </button>
                )}
                <button aria-label="Submit search">
                  <Search />
                </button>
              </form>
              <div className="libTags">
                <small>Suggested</small>
                {vibes.map((v) => (
                  <button
                    key={v}
                    aria-pressed={q.toLowerCase() === v.toLowerCase()}
                    onClick={() => {
                      setQuery(v)
                      remember(v)
                    }}
                  >
                    {v}
                    <Oval />
                  </button>
                ))}
              </div>
              {!q && history.length > 0 && (
                <div className="libHistory">
                  <div>
                    <small>Recent searches</small>
                    <button onClick={() => store([])}>Clear all</button>
                  </div>
                  {history.map((h) => (
                    <span key={h}>
                      <button
                        onClick={() => {
                          setQuery(h)
                          remember(h)
                        }}
                      >
                        <Clock3 size={14} />
                        {h}
                      </button>
                      <button
                        aria-label={'Forget ' + h}
                        onClick={() => store(history.filter((x) => x !== h))}
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="libResults">
                <h2>{q ? 'Search results' : 'Featured designs'}</h2>
                <Counter n={results.length} />
              </div>
            </>
          )}
          <div className="libGrid" ref={resultGrid}>
            {!saved && <div className="scanLine" key={'scan' + query} />}
            {results.map((p, i) => (
              <article
                key={p.id}
                data-code={p.id}
                style={{ '--wait': Math.min(i, 5) * 65 + 'ms' }}
                onTouchStart={(e) => {
                  swipe.current = e.touches[0]
                }}
                onTouchEnd={(e) => {
                  if (!saved || !swipe.current) return
                  const a = swipe.current,
                    b = e.changedTouches[0]
                  if (a.clientX - b.clientX > 78 && Math.abs(a.clientY - b.clientY) < 42)
                    toggle(p, e.currentTarget)
                  swipe.current = null
                }}
              >
                <button
                  className="card"
                  onClick={() => {
                    remember()
                    setInspection({ item: p, list: results })
                  }}
                >
                  <img src={p.file} alt={p.color + ' T-shirt'} />
                  <span className="libMeta">
                    <strong>
                      <Mark text={p.name} q={saved ? '' : q} />
                    </strong>
                    <small>
                      <Mark
                        text={'TRP-' + p.id + ' / ' + p.vibe + ' / ' + p.color}
                        q={saved ? '' : q}
                      />
                    </small>
                    {saved && (
                      <>
                        <small>✦ 1 of 1</small>
                        <b>
                          Quick view <ArrowUpRight size={16} />
                        </b>
                      </>
                    )}
                  </span>
                </button>
                <button
                  className="libLove"
                  aria-label={(fav.includes(p.id) ? 'Remove ' : 'Save ') + p.name}
                  aria-pressed={fav.includes(p.id)}
                  onClick={(e) => toggle(p, e.currentTarget.parentElement)}
                >
                  <Heart size={20} fill={fav.includes(p.id) ? 'currentColor' : 'none'} />
                </button>
              </article>
            ))}
          </div>
          {!results.length && (
            <div className="libEmpty">
              {saved ? <Heart size={78} strokeWidth={1} /> : <div className="snow" />}
              <h2>{saved ? 'Nothing saved.' : 'No signal'}</h2>
              <p>
                {saved
                  ? 'Your archive is empty. Find something you love.'
                  : 'No designs found. Try a name, color or code.'}
              </p>
              {!saved && (
                <button
                  onClick={() => {
                    setQuery('')
                    input.current.focus()
                  }}
                >
                  Reset search <ArrowRight />
                </button>
              )}
            </div>
          )}
        </div>
        {saved ? (
          <a className="libExplore" href={shopUrl}>
            Explore all designs <ArrowUpRight />
          </a>
        ) : (
          <div className="libStatus">
            <small>
              <i /> System online
            </small>
            <small>Esc to close</small>
          </div>
        )}
        {notice && !inspection && (
          <div className="libToast" role="status">
            <ToastProgress event={notice} />
            <span>
              {notice.removing ? 'Removed' : 'Design saved'} · {notice.p.name}
            </span>
            <button
              onClick={() => {
                if (fav.includes(notice.p.id) !== notice.removing) save(notice.p)
                notify(null)
              }}
            >
              Undo
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
