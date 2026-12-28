import React from 'react'
import { Menu } from 'lucide-react'
import { NavText, NavIcon, Oval } from '../components/Marks.jsx'
import { useWishlist } from '../features/wishlist/Wishlist.jsx'
import { shopUrl, homeUrl, shop, ig } from '../services/routes.js'
import { TvLogo } from './TvLogo.jsx'
export function Navigation({ setModal }) {
  return (
    <>
      <a href={shopUrl}>
        <NavText text="Shop all" />
        <Oval />
      </a>
      <a href={shop ? homeUrl + '#collection' : '#collection'} onClick={() => setModal(null)}>
        <NavText text="Latest drop" />
        <Oval />
      </a>
      <a href={location.pathname + location.search + '#custom'} onClick={() => setModal(null)}>
        <NavText text="Custom" />
        <Oval />
      </a>
    </>
  )
}
export function Header({ intro, slide, setModal, setQuery }) {
  const { fav, destination } = useWishlist()
  return (
    <>
      <aside className={intro ? 'announcement-' + intro : undefined}>
        <span>
          ✦ &nbsp; EXCLUSIVE 1 OF 1 DESIGNS &nbsp; — &nbsp; PLACE YOUR BID VIA INSTAGRAM &nbsp; ✦
        </span>
      </aside>
      <header className={intro ? 'nav-' + intro : undefined}>
        <nav>
          <Navigation setModal={setModal} />
        </nav>
        <button className="mobile" aria-label="Menu" onClick={() => setModal('Menu')}>
          <Menu />
        </button>
        <TvLogo slide={slide} />
        <div>
          <button
            aria-label="Search"
            onClick={() => {
              setQuery('')
              setModal('Search')
            }}
          >
            <NavIcon type="search" />
          </button>
          <button ref={destination} aria-label="Saved" onClick={() => setModal('Saved')}>
            <NavIcon type="heart" />
            {fav.length || ''}
          </button>
          <a className="ig" href={ig}>
            <NavText text="Instagram" /> <NavIcon type="arrow" />
            <Oval />
          </a>
        </div>
      </header>
    </>
  )
}
