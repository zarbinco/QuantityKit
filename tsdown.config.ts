import { readFileSync } from 'node:fs'
import { URL } from 'node:url'
import { defineConfig } from 'tsdown'

const manifest = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as {
  exports: Record<string, { import: string }>
}

const entry = Object.fromEntries(
  Object.values(manifest.exports).map(({ import: output }) => {
    const name = output.replace(/^\.\/dist\//u, '').replace(/\.js$/u, '')
    return [name, `src/${name}.ts`]
  }),
)

export default defineConfig({
  entry,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  dts: true,
  sourcemap: true,
})
