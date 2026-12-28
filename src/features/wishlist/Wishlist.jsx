import React, { useState } from 'react'
import { readList, writeList } from '../../services/storage.js'
import { flyToWishlist } from './fly.js'
import { SavedToast } from './SavedToast.jsx'
const Context = React.createContext(null)
export const useWishlist = () => React.useContext(Context)
export function WishlistProvider({ children }) {
  const [fav, setFavorites] = useState(() => readList('trapSaved'))
  const destination = React.useRef(null)
  const [event, setEvent] = useState(null)
  function save(p, button, preview) {
    const removed = fav.includes(p.id)
    if (button) setEvent(preview ? null : { product: p, removed })
    if (!removed) flyToWishlist(button, destination.current, preview)
    const next = removed ? fav.filter((id) => id !== p.id) : [...fav, p.id]
    setFavorites(next)
    writeList('trapSaved', next)
  }
  return (
    <Context.Provider value={{ fav, save, destination, event, setEvent }}>
      {children}
    </Context.Provider>
  )
}
export function WishlistNotice() {
  const { event, setEvent, save, fav } = useWishlist()
  return <SavedToast event={event} clear={setEvent} save={save} fav={fav} />
}
