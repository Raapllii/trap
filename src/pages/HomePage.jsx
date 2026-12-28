import { useScrollReveal } from '../hooks/useScrollReveal.js'
import React, { useState } from 'react'
import { featured } from '../data/catalog.js'
import { shopUrl } from '../services/routes.js'
import { Inspection } from '../components/Inspection.jsx'
import { InkTitle } from '../components/InkTitle.jsx'
import { NavText, NavIcon } from '../components/Marks.jsx'
import { FeaturedCard } from '../features/home/FeaturedCard.jsx'
import { VibeSection } from '../features/home/Vibes.jsx'
export function HomePage() {
  const [preview, openPreview] = useState(null)
  React.useLayoutEffect(() => {
    if (location.hash === '#collection') document.getElementById('collection').scrollIntoView()
  }, [])
  const [written, setWritten] = useState(false)
  const products = React.useRef(null)
  const visible = useScrollReveal(products)
  return (
    <main id="collection" className="highlights">
      <section className="featuredScreen">
        <div className="heading">
          <InkTitle onDone={setWritten}>Featured Drop</InkTitle>
          <a href={shopUrl} className="viewAll">
            <NavText text="View all" duration={990} />
            <NavIcon type="arrow" />
          </a>
        </div>
        <div
          ref={products}
          className={written && visible ? 'grid revealProducts' : 'grid waitProducts'}
        >
          {featured.map((p) => (
            <FeaturedCard key={p.id} product={p} inspect={openPreview} />
          ))}
        </div>
        {preview && (
          <div className="archive">
            <Inspection
              item={preview}
              list={featured}
              open={openPreview}
              roll={products}
              frameSelector=".card img"
            />
          </div>
        )}
      </section>
      <VibeSection />
    </main>
  )
}
