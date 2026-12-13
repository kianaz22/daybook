import { webcrypto } from 'node:crypto'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

if (typeof globalThis.crypto?.getRandomValues !== 'function') {
  globalThis.crypto = webcrypto
}

const major = Number(process.versions.node.split('.')[0])
if (major < 18) {
  console.error(
    `\nDaybook needs Node 18+ (20 recommended). You have ${process.version}.\n` +
      'Run:\n  source ~/.nvm/nvm.sh && nvm use 20 && pnpm dev\n',
  )
  process.exit(1)
}

const require = createRequire(import.meta.url)
const viteRoot = dirname(require.resolve('vite/package.json'))
const viteBin = pathToFileURL(join(viteRoot, 'bin/vite.js')).href
await import(viteBin)
