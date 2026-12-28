import React, { useState } from 'react'
import { shop } from './services/routes.js'
import { WishlistNotice } from './features/wishlist/Wishlist.jsx'
import { useHero } from './features/hero/useHero.js'
import { Hero } from './features/hero/Hero.jsx'
import { Header } from './layout/Header.jsx'
import { EndCredits } from './layout/Footer.jsx'
import { CustomStudio } from './features/custom/CustomStudio.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { ShopPage } from './pages/ShopPage.jsx'
import { Overlays } from './layout/Overlays.jsx'
export function App() {
  const [modal, setModal] = useState(null)
  const [query, setQuery] = useState('')
  const hero = useHero(modal)
  return (
    <>
      <div className={shop ? undefined : 'firstScreen'}>
        <Header intro={hero.intro} slide={hero.slide} setModal={setModal} setQuery={setQuery} />
        {!shop && <Hero {...hero} />}
      </div>
      {shop ? <ShopPage /> : <HomePage />}
      <CustomStudio />
      <EndCredits />
      <WishlistNotice />
      <Overlays modal={modal} setModal={setModal} query={query} setQuery={setQuery} />
    </>
  )
}
