import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
mkdirSync('dist/shop', { recursive: true })
writeFileSync(
  'dist/shop/index.html',
  readFileSync('dist/index.html', 'utf8').replace(
    '<html lang="en">',
    '<html lang="en"><base href="/">',
  ),
)
