import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const manifest = await readFile(new URL('../plugin.yaml', import.meta.url), 'utf8')
const version = manifest.match(/^version:[ \t]*([\w.+-]+)[ \t]*$/m)?.[1]
if (!version) throw new Error('plugin.yaml must declare a plugin version')

const { outputFiles } = await build({
  absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
  entryPoints: ['src/index.ts'],
  outfile: 'desktop/plugin.js',
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  minifySyntax: true,
  minifyIdentifiers: true,
  minifyWhitespace: true,
  define: { BLUELINE_VERSION: JSON.stringify(version) },
  loader: { '.webp': 'dataurl', '.woff2': 'dataurl' },
  external: ['@hermes/plugin-sdk', 'react', 'react/jsx-runtime'],
  logLevel: 'info',
})

if (outputFiles.length !== 1) throw new Error('The desktop plugin must build to one ESM file')
const [bundle] = outputFiles
await mkdir(dirname(bundle.path), { recursive: true })
await writeFile(bundle.path, bundle.contents)
