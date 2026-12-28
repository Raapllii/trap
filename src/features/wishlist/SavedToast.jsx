import React, { useEffect } from 'react'

export function ToastProgress({ event }) {
  const ref = React.useRef(null)
  React.useLayoutEffect(() => {
    const animation = ref.current.animate(
      [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
      {
        duration: 5000,
        fill: 'both',
        easing: 'linear',
        delay: event.started ? event.started - performance.now() : 0,
      },
    )
    return () => animation.cancel()
  }, [event])
  return <span ref={ref} className="toastProgress" aria-hidden="true" />
}

export function SavedToast({ event, clear, save, fav }) {
  const { product, removed } = event || {}
  const active = product && fav.includes(product.id) !== removed
  useEffect(() => {
    if (!product) return
    if (!active) {
      clear(null)
      return
    }
    const timer = setTimeout(() => clear(null), 5000)
    return () => clearTimeout(timer)
  }, [event, active, clear])
  if (!active) return null
  return (
    <div className="savedToast" role="status">
      <ToastProgress event={event} />
      <span>
        {removed ? 'Design removed' : 'Design saved'} · {product.name}
      </span>
      <button
        type="button"
        onClick={() => {
          clear(null)
          save(product)
        }}
      >
        Undo
      </button>
    </div>
  )
}
