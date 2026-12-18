import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const read = (path) => readFileSync('dist/' + path)
const embed = (file, mime) => 'data:' + mime + ';base64,' + read(file).toString('base64')
const pages = read('index.html').toString()
const license = readFileSync('node_modules/three/LICENSE', 'utf8')
writeFileSync('dist/three-license.txt', license)
const [tag, js] = pages.match(/<script [^>]*src="([^"]+)"><\/script>/)
const [link, css] = pages.match(/<link rel="stylesheet" [^>]*href="([^"]+)">/)
const style = read(css).toString().replace('../places.webp', embed('places.webp', 'image/webp'))
const script = read(js).toString().replaceAll('</script', '<\\/script')
const html = pages
  .replace(link, () => '<style>' + style + '</style>')
  .replaceAll('./mark.svg', embed('mark.svg', 'image/svg+xml'))
  .replace('./busan.json', embed('busan.json', 'application/json'))
  .replace('./overview.webp', embed('overview.webp', 'image/webp'))
  .replace(tag, () => '<!--\n' + license + '\n-->\n<script type="module">' + script + '</script>')
assert.doesNotMatch(html, /(?:src|href)="\.\/|url\(\.\.\//)
assert.equal((html.match(/data:image\/webp;base64,/g) ?? []).length, 2)
writeFileSync('dist/busan.html', html)
