import test from 'node:test'
import assert from 'node:assert/strict'
import {
  matchesDesign,
  orderDesigns,
  searchDesigns,
} from '../src/data/selectors.mjs'
const items = [
  { id: '01', name: 'Signal Loss', color: 'Black', vibe: 'Industrial' },
  { id: '02', name: 'Neon Ritual', color: 'White', vibe: 'Grunge' },
]
test('search by code, words, color, and category', () => {
  for (const q of ['TRP-01', 'trp01', 'TRP–01', 'black signal', 'industrial'])
    assert.deepEqual(searchDesigns(items, q), [items[0]])
  assert.deepEqual(searchDesigns(items, 'white industrial'), [])
})
test('OR within filters and AND between groups', () => {
  const groups = [
    ['Industrial', 'Grunge'],
    ['Black', 'White'],
  ]
  const filter = (tags) => items.filter((p) => matchesDesign(p, tags, groups))
  assert.deepEqual(filter([]), items)
  assert.deepEqual(filter(['Industrial', 'Grunge', 'White']), [items[1]])
  assert.deepEqual(filter(['Grunge', 'Black']), [])
})
test('sorting never mutates the catalog', () => {
  for (const order of ['Name A–Z', 'Oldest first'])
    assert.equal(orderDesigns(items, order)[0].id, '02')
  for (const order of ['Newest first', 'Name Z–A', 'Design code'])
    assert.equal(orderDesigns(items, order)[0].id, '01')
  assert.equal(items[0].id, '01')
})

import { readFileSync, existsSync } from 'node:fs'
test('all design IDs remain unique and their local images exist', () => {
  const posts = JSON.parse(
    readFileSync(new URL('../src/data/posts.json', import.meta.url), 'utf8'),
  )
  assert.equal(new Set(posts.map((p) => p.id)).size, posts.length)
  for (const item of posts) {
    assert.ok(existsSync(new URL('../public/' + item.file, import.meta.url)))
    assert.ok(item.name && item.vibe && item.color)
  }
})
