import { spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))

function run(label, command, args, capture = false) {
  console.log('\n[gate] ' + label)
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
  })
  if (capture && result.stdout) process.stdout.write(result.stdout)
  if (result.error) throw new Error(label + ': ' + result.error.message)
  if (result.status !== 0) throw new Error(label + ': ' + (result.signal ?? 'exit ' + result.status))
  return result.stdout
}

async function validateHermes() {
  const result = run('Hermes validation', 'hermes', ['plugins', 'validate', '.', '--json'], true)
  let report
  try {
    report = JSON.parse(result)
  } catch {
    throw new Error('Hermes validation: expected a JSON report')
  }
  const expectedWarnings = JSON.parse(await readFile(new URL('./validate-expected-warnings.json', import.meta.url), 'utf8'))
  const selectors = JSON.parse(await readFile(new URL('./compliance-allowlist.json', import.meta.url), 'utf8'))
  const warnings = report?.warnings
  if (report?.ok !== true || !Array.isArray(warnings) || warnings.some(warning => typeof warning !== 'string')) {
    throw new Error('Hermes validation: expected ok: true and only exact approved selector warnings')
  }
  const selectorCount = warnings.reduce((total, warning) => total + (warning.match(/app markup selector/g)?.length ?? 0), 0)
  if (selectorCount > selectors.length) {
    throw new Error('Hermes validation: app markup selector warnings exceed the selector allowlist')
  }
  const normalizeWarning = warning => warning.replace(/desktop\/plugin\.js:\d+/g, 'desktop/plugin.js:N')
  const allowed = new Set(expectedWarnings.map(normalizeWarning))
  if (warnings.some(warning => !allowed.delete(normalizeWarning(warning)))) {
    throw new Error('Hermes validation: expected ok: true and only exact approved selector warnings')
  }
}

try {
  const args = process.argv.slice(2)
  const portable = args.length === 1 && args[0] === '--portable'
  if (args.length > 0 && !portable) throw new Error('Usage: npm run gate -- [--portable]')
  run('Typecheck', 'npm', ['run', 'typecheck'])
  run('Tests', 'npm', ['test'])
  run('Build', 'npm', ['run', 'build'])
  run('Bundle tracked in index', 'git', ['ls-files', '--error-unmatch', 'desktop/plugin.js'])
  run('Bundle matches index', 'git', ['diff', '--exit-code', '--', 'desktop/plugin.js'])
  run('Compliance', process.execPath, ['scripts/check-compliance.mjs'])
  if (!portable) await validateHermes()
  console.log(portable ? '[gate] Portable checks passed.' : '[gate] All checks passed.')
} catch (error) {
  console.error('[gate] Failed at ' + error.message)
  process.exitCode = 1
}
