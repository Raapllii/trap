// Discourage native image saving without intercepting touch gestures or text editing.
const media = [
  'img', 'picture', 'canvas', 'video', 'svg', '[role="img"]',
  '#drop', '.logo', '.tube', '.press', '.vibeCard', '.ivStage', '.aFrame',
  '.featuredScreen .card', '.libGrid .card',
].join(',')

function preventMediaAction(event) {
  const target = event.target
  if (!(target instanceof Element)) return
  if (target.closest('input:not([type="range"]), textarea, [contenteditable="true"]')) return
  if (target.closest(media)) event.preventDefault()
}

export function installMediaGuard() {
  const controller = new AbortController()
  const options = { capture: true, signal: controller.signal }
  document.addEventListener('contextmenu', preventMediaAction, options)
  document.addEventListener('dragstart', preventMediaAction, options)
  return () => controller.abort()
}
