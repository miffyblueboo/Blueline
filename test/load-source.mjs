import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

export async function bundleSource(url) {
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(url)],
    bundle: true,
    format: 'esm',
    loader: { '.webp': 'dataurl' },
    write: false,
  })
  return outputFiles[0].text
}

let moduleId = 0

export async function loadSource(url) {
  const source = await bundleSource(url)
  return import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}#${moduleId++}`)
}
