import React from 'react'
import { Heart } from 'lucide-react'
import { useWishlist } from '../wishlist/Wishlist.jsx'
export function FeaturedCard({ product: p, inspect }) {
  const { fav, save } = useWishlist()
  const heart = (p) => (
    <button
      className="heart"
      aria-label={'Save ' + p.name}
      aria-pressed={fav.includes(p.id)}
      onClick={(e) => save(p, e.currentTarget)}
    >
      <Heart size={19} fill={fav.includes(p.id) ? 'currentColor' : 'none'} />
    </button>
  )
  return (
    <article key={p.id} data-code={p.id}>
      <button className="card" onClick={() => inspect(p)}>
        <img src={p.file} alt={p.name + ' ' + p.color + ' tee'} />
        <em>1 OF 1</em>
        <strong>{p.name}</strong>
        <small>
          TRP–{p.id} / {p.vibe}
        </small>
      </button>
      {heart(p)}
    </article>
  )
}
