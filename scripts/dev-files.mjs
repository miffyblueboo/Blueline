import { constants } from 'node:fs'
import { copyFile, lstat, mkdir, mkdtemp, rename, rm, rmdir, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const home = resolve(process.env.HERMES_HOME || join(homedir(), '.hermes'))
const desktop = join(home, 'desktop-plugins')
const plugin = join(desktop, 'blueline')
const marker = join(plugin, '.blueline-dev-install')
const pyPlugin = join(home, 'plugins', 'blueline')
const pyMarker = join(pyPlugin, '.blueline-dev-install')
const files = [
  { source: 'desktop/plugin.js', target: join(plugin, 'plugin.js'), owner: marker },
  ...['plugin.yaml', '__init__.py', 'quota_backend.py'].map(name => ({
    source: name,
    target: join(pyPlugin, name),
    owner: `${pyMarker}-${name}`,
  })),
  ...['blueline-paper.yaml', 'blueline-ink.yaml'].map(name => ({
    source: `skins/${name}`,
    target: join(home, 'skins', name),
    owner: `${marker}-${name}`,
  })),
]

async function stat(path) {
  try {
    return await lstat(path)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

async function withLock(action) {
  await mkdir(desktop, { recursive: true })
  const lock = join(desktop, '.blueline-dev-lock')
  try {
    await mkdir(lock)
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    throw new Error(`Another Blueline dev operation holds ${lock}`)
  }
  try {
    await action()
  } finally {
    await rmdir(lock)
  }
}

export async function install() {
  const available = []
  for (const file of files) {
    const source = join(root, file.source)
    if ((await stat(source))?.isFile()) available.push({ ...file, source })
  }
  if (available[0]?.owner !== marker) throw new Error('Run npm run build before installing Blueline')

  await withLock(async () => {
    const directory = await stat(plugin)
    if (directory && (!directory.isDirectory() || !(await stat(marker))?.isFile())) {
      throw new Error(`Existing Blueline directory is outside the dev install: ${plugin}`)
    }
    for (const { target, owner } of available) {
      const existing = await stat(target)
      if (existing && (!existing.isFile() || !(await stat(owner))?.isFile())) {
        throw new Error(`Existing file is outside the dev install: ${target}`)
      }
    }

    if (!directory) {
      await mkdir(plugin)
      try {
        await writeFile(marker, '', { flag: 'wx' })
      } catch (error) {
        await rmdir(plugin)
        throw error
      }
    }

    for (const { source, target, owner } of available) {
      const parent = dirname(target)
      await mkdir(parent, { recursive: true })
      const staging = await mkdtemp(join(parent, '.blueline-'))
      try {
        const staged = join(staging, 'asset')
        await copyFile(source, staged)
        if ((await stat(owner))?.isFile()) {
          await rename(staged, target)
        } else {
          await writeFile(owner, '', { flag: 'wx' })
          try {
            await copyFile(staged, target, constants.COPYFILE_EXCL)
          } catch (error) {
            await rm(owner)
            throw error
          }
        }
      } finally {
        await rm(staging, { recursive: true, force: true })
      }
      console.log(`Installed ${target}`)
    }
  })
}

export async function uninstall() {
  if (!(await stat(desktop))?.isDirectory()) return

  await withLock(async () => {
    if (!(await stat(plugin))?.isDirectory() || !(await stat(marker))?.isFile()) return

    for (const { target, owner } of files.slice().reverse()) {
      if (!(await stat(owner))?.isFile()) continue
      await rm(target, { force: true })
      await rm(owner)
      console.log(`Removed ${target}`)
    }

    for (const dir of [pyPlugin, plugin]) {
      try {
        await rmdir(dir)
      } catch (error) {
        if (error.code !== 'ENOENT' && error.code !== 'ENOTEMPTY') throw error
      }
    }
  })
}
