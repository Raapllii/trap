import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Inspection } from '../components/Inspection.jsx'
import { ig } from '../services/routes.js'
import { Navigation } from './Header.jsx'
import { Library } from '../features/library/Library.jsx'
export function Overlays({ modal, setModal, query, setQuery }) {
  const resultGrid = React.useRef(null)
  const [inspection, setInspection] = useState(null)
  useEffect(() => {
    document.body.style.overflow = modal ? 'hidden' : ''
    let esc = (e) => {
      if (e.key === 'Escape' && modal === 'Menu') setModal(null)
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !inspection &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        setQuery('')
        setModal('Search')
      }
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [modal, inspection])
  return (
    <>
      {modal === 'Menu' && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div
            role="dialog"
            aria-modal="true"
            className="panel"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close" aria-label="Close" onClick={() => setModal(null)}>
              <X />
            </button>
            <h2>{modal}</h2>
            <nav>
              <Navigation setModal={setModal} />
              <a href={ig}>Instagram ↗</a>
            </nav>
          </div>
        </div>
      )}
      {(modal === 'Search' || modal === 'Saved') && (
        <Library
          mode={modal}
          {...{ setModal, query, setQuery, inspection, setInspection, resultGrid }}
        />
      )}
      {inspection && (
        <div className="archive">
          <Inspection
            item={inspection.item}
            list={inspection.list}
            open={(item) => setInspection(item ? { ...inspection, item } : null)}
            roll={resultGrid}
            frameSelector=".card img"
          />
        </div>
      )}
    </>
  )
}
