// Downloads every Unsplash photo named in src/content.js into public/photos,
// so the site never waits on another server. Run `npm run photos` after adding ids.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const dir = new URL('../public/photos/', import.meta.url)
mkdirSync(dir, { recursive: true })
const content = readFileSync(new URL('../src/content.js', import.meta.url), 'utf8')
const ids = [...new Set(content.match(/\d{9,13}-[0-9a-f]{12}/g))]
const jobs = ids.flatMap((id) => [800, 1800].map((w) => ({ id, w, file: new URL(`${id}-${w}.webp`, dir) }))).filter((j) => !existsSync(j.file))
let failed = 0

async function worker() {
  for (let job; (job = jobs.shift()); ) {
    try {
      const res = await fetch(`https://images.unsplash.com/photo-${job.id}?fm=webp&fit=crop&w=${job.w}&q=72`, { signal: AbortSignal.timeout(60000) })
      if (!res.ok) throw new Error(res.status)
      writeFileSync(job.file, Buffer.from(await res.arrayBuffer()))
    } catch (error) {
      failed++
      console.error(`Could not download ${job.id} at ${job.w}px: ${error.message}`)
    }
  }
}
await Promise.all(Array.from({ length: 5 }, worker))
console.log(`${ids.length} photos checked, ${failed} downloads failed`)
process.exitCode = failed ? 1 : 0
