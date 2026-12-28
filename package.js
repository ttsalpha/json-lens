import { execFileSync } from 'node:child_process'
import { cp, mkdir, readFile, rm } from 'node:fs/promises'

const { version } = JSON.parse(await readFile('src/manifest.json', 'utf8'))
const zip = `json-lens-${version}.zip`

await rm('release', { recursive: true, force: true })
await rm('dist', { recursive: true, force: true })
await import('./build.js')
await mkdir('release')
// Unzipping yields one folder to pick in "Load unpacked"
await cp('dist', 'release/json-lens', { recursive: true })
execFileSync('zip', ['-qr', zip, 'json-lens'], { cwd: 'release' })
