import React from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.jsx'
import { WishlistProvider } from './features/wishlist/Wishlist.jsx'
import './features/wishlist/saved-toast.css'
import './features/library/library.css'
import './components/inspection.css'
import '@fontsource/anton/latin-400.css'
import '@fontsource/bebas-neue/latin-400.css'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/space-grotesk/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './styles/base.css'
import './features/home/highlights.css'
import './features/hero/viewport.css'
import './features/home/layout.css'
import './features/custom/studio.css'
import './layout/footer.css'
import './features/wishlist/flight.css'
import './pages/shop.css'
import './styles/mediaGuard.css'
import { installMediaGuard } from './services/mediaGuard.js'

const removeMediaGuard = installMediaGuard()
if (import.meta.hot) import.meta.hot.dispose(removeMediaGuard)

createRoot(document.getElementById('root')).render(
  <WishlistProvider>
    <App />
  </WishlistProvider>,
)
