// Run after Vite to bundle the local catalog for opening directly via file://.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const text = (path) => readFileSync(path, 'utf8')
const uri = (path, type) =>
  'data:' + type + ';base64,' + readFileSync(path).toString('base64')
const files = readdirSync('dist/assets')
const bundle = (ext) => {
  const matches = files.filter((name) => name.endsWith(ext))
  if (matches.length !== 1)
    throw new Error('Expected a single ' + ext + ' entry in dist/assets')
  return text('dist/assets/' + matches[0])
}
let css = bundle('.css'),
  js = bundle('.js')
for (const file of files.filter((f) => f.endsWith('.woff2'))) {
  css = css.replaceAll('./' + file, uri('dist/assets/' + file, 'font/woff2'))
}
for (const file of readdirSync('dist').filter((f) => f.endsWith('.jpg'))) {
  js = js.replaceAll(file, uri('dist/' + file, 'image/jpeg'))
}
const offline = text('index.html')
  .replace('TRAP — Exclusive T-shirt Designs', 'TRAP — Exclusive Designs')
  .replace('</title>', () => '</title><style>' + css + '</style>')
  .replace(
    /<script type="module" src="[^"]+"><\/script>/,
    () =>
      '<script type="module">' +
      js.replaceAll('</script', '<\\/script') +
      '</script>',
  )
writeFileSync('TRAP.html', offline)
