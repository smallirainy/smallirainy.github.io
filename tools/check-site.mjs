// Run after a production build, without contacting third-party services.
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import assert from 'node:assert/strict'

const root = 'public'
const read = file => readFileSync(join(root, file), 'utf8')
const documents = readdirSync(root, { recursive: true }).filter(file => file.endsWith('.html'))
assert(documents.length > 0)
for (const file of documents) {
  const html = read(file)
  for (const [, raw] of html.matchAll(/<(?:a|link|script|img)\b[^>]*?\b(?:href|src)="(\/[^"]*)"/g)) {
    if (raw.startsWith('//')) continue
    const pathname = decodeURIComponent(raw.split(/[?#]/)[0])
    const target = join(root, pathname, pathname.endsWith('/') ? 'index.html' : '')
    assert(!relative(root, target).startsWith('..') && existsSync(target), file + ' → ' + raw)
  }
}
const home = read('index.html')
assert.match(home, /class="coast-feed/)
assert.match(home, /\/images\/tree.jpg/)
assert.match(home, /\/images\/dog.png/)
assert.doesNotMatch(home, /Hello World/)
assert.match(read('archives/index.html'), /Hello World/)
assert.match(read('search.xml'), /第一篇碎碎念/)
assert.match(read('notes/index.html'), /id="coast-notes"/)
const about = read('about/index.html')
assert.equal((about.match(/title="\d{4}-\d{2}-\d{2} · \d+ 次"/g) || []).length, 364)
const posts = documents.filter(f => /class="[^"]*post-content/.test(read(f)))
assert(posts.length >= 2)
for (const post of posts) assert.match(read(post), /class="word-count">\d+/)
assert.match(read('2026/12/18/suisuinian/index.html'), /coast-comment-config/)
console.log('OK: local links and assets across ' + documents.length + ' pages, archives, search, calendar, word counts and comment configuration.')
