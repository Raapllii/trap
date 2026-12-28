export const ig = 'https://www.instagram.com/1trap.co/',
  dm = 'https://ig.me/m/1trap.co'
const local = location.protocol === 'file:'
const params = new URLSearchParams(location.search)
export const shop = local ? params.get('page') === 'shop' : /^\/shop\/?$/.test(location.pathname)
export const homeUrl = local ? location.pathname : '/'
export const shopUrl = local ? '?page=shop' : '/shop'
export const vibeUrl = (v) => shopUrl + (local ? '&' : '?') + 'vibe=' + v.toLowerCase()
