export function matchesDesign(product, tags, groups) {
  return groups.every((group) => {
    const selected = group.filter((tag) => tags.includes(tag))
    return !selected.length || selected.includes(product.vibe) || selected.includes(product.color)
  })
}
export function orderDesigns(products, order) {
  const list = [...products]
  if (order === 'Oldest first') list.reverse()
  if (order.startsWith('Name'))
    list.sort((a, b) => a.name.localeCompare(b.name) * (order === 'Name A–Z' ? 1 : -1))
  if (order === 'Design code') list.sort((a, b) => a.id.localeCompare(b.id))
  return list
}
export function searchDesigns(items, query) {
  const tokens = query.trim().toLowerCase().replace(/[–—-]/g, ' ').split(/\s+/)
  return items.filter((p) => {
    const fields = (
      'trp ' +
      p.id +
      ' trp' +
      p.id +
      ' ' +
      p.name +
      ' ' +
      p.vibe +
      ' ' +
      p.color
    ).toLowerCase()
    return tokens.every((t) => fields.includes(t))
  })
}
