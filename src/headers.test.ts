import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it('allows exactly the script inside index.html', () => {
  const [, script] = /<script>([\s\S]*?)<\/script>/.exec(readFileSync('index.html', 'utf8'))!
  const allowed = [...readFileSync('public/_headers', 'utf8').matchAll(/'sha256-(.+?)'/g)].map((m) => m[1])
  expect(allowed).toEqual([createHash('sha256').update(script!).digest('base64')])
})
