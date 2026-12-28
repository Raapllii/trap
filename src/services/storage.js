export function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}
export function writeList(key, values) {
  try {
    localStorage.setItem(key, JSON.stringify(values))
  } catch {
    /* Keep in-memory state when storage is disabled. */
  }
}
