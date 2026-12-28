// Keep the animation inside the active top layer when a product dialog is open.
export function flyToWishlist(button, nav, preview) {
  if (!button || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const dialog = preview?.dialog
  const host = dialog || document.body
  const photo =
    preview?.image ||
    button.closest('article')?.querySelector('img')

  if (!photo || !nav) return
  const bounds = nav.getBoundingClientRect()
  const floating = dialog || bounds.top < 0 || bounds.bottom > innerHeight
  let target = nav
  if (floating) {
    target = document.createElement('div')
    target.setAttribute('aria-hidden', 'true')
    target.className = 'flyDestination'
    target.append(button.querySelector('svg').cloneNode(true))
    host.append(target)
    target.animate(
      [
        { opacity: 0, scale: '.55' },
        { opacity: 1, scale: '1', offset: 0.18 },
        { opacity: 1, scale: '1', offset: 0.82 },
        { opacity: 0, scale: '.8' },
      ],
      { duration: 950, fill: 'both' },
    ).onfinish = () => target.remove()
  }
  const r = photo.getBoundingClientRect(),
    dest = target.getBoundingClientRect()
  const x = (Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2
  const y = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2
  const dx = dest.left + dest.width / 2 - x,
    dy = dest.top + dest.height / 2 - y
  const thumb = new Image()
  thumb.src = photo.currentSrc || photo.src
  thumb.alt = ''
  thumb.className = 'wishlistFlight'
  thumb.style.left = x + 'px'
  thumb.style.top = y + 'px'
  host.append(thumb)
  const arc = Math.min(95, innerWidth * 0.13) * (x > innerWidth * 0.6 ? -1 : 1)
  const flight = thumb.animate(
    [
      { transform: 'translate(0,0) scale(1.35) rotate(-6deg)', opacity: 0.95 },
      {
        transform:
          'translate(' +
          (dx * 0.46 + arc) +
          'px,' +
          (dy * 0.5 - 28) +
          'px) scale(.88) rotate(8deg)',
        offset: 0.48,
        opacity: 1,
      },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.09) rotate(16deg)', opacity: 0.25 },
    ],
    { duration: 560, easing: 'cubic-bezier(.35,.02,.5,1)', fill: 'forwards' },
  )
  flight.onfinish = flight.oncancel = () => thumb.remove()
  target
    .querySelector('svg')
    ?.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.4)', color: '#ed2636', fill: '#ed2636' },
        { transform: 'scale(1)' },
      ],
      { delay: 490, duration: 280 },
    )
}
