// Public counts only. Keep the previous snapshot if GitHub is unavailable.
import { writeFile } from 'node:fs/promises'
const url = 'https://github.com/users/smallirainy/contributions'
const response = await fetch(url, { signal: AbortSignal.timeout(18000), headers: { 'Accept-Language': 'en' } })
if (!response.ok) throw Error('GitHub calendar: HTTP ' + response.status)
const html = await response.text()
const counts = new Map()
for (const [, id, count] of html.matchAll(/<tool-tip[^>]*for="(contribution-day-component-[^"]+)"[^>]*>(No|[\d,]+) contributions? on /g)) {
  counts.set(id, count === 'No' ? 0 : Number(count.replaceAll(',', '')))
}
const dates = []
for (const [cell] of html.matchAll(/<td [^>]*data-date="[^"]+"[^>]*>/g)) {
  const date = cell.match(/data-date="([\d-]+)"/)?.[1]
  const id = cell.match(/ id="([^"]+)"/)?.[1]
  if (date && counts.has(id)) dates.push([date, counts.get(id)])
}
dates.sort(([a], [b]) => a.localeCompare(b))
const recent = dates.slice(-364)
if (recent.length !== 364 || recent.some(([date, n], i) =>
  Date.parse(date) !== Date.parse(recent[0][0]) + i * 86400000 || !Number.isInteger(n))) {
  throw Error('Incomplete GitHub calendar. Previous snapshot preserved.')
}
const snapshot = { start: recent[0][0], end: recent.at(-1)[0], counts: recent.map(d => d[1]) }
await writeFile(new URL('../source/_data/activity.json', import.meta.url), JSON.stringify(snapshot) + '\n')
console.log('GitHub calendar:', snapshot.start, snapshot.end, snapshot.counts.reduce((a,b) => a+b, 0))
