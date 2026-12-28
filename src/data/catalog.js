import posts from './posts.json'
export const vibes = ['Industrial', 'Grunge', 'Goth', 'Graphic']
export const items = posts
const byId = new Map(items.map((item) => [item.id, item]))
export function collection(ids) {
  return ids.map((id) => byId.get(id))
}
export const slides = collection(['03', '07', '18'])
export const featured = collection(['01', '02', '03', '13'])
export const vibeCovers = collection(['07', '16', '09', '11'])
