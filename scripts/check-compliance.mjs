import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('../', import.meta.url))
const entry = 'desktop/plugin.js'
const allowedImports = new Set(['@hermes/plugin-sdk', 'react', 'react/jsx-runtime'])
const globals = new Set(['window', 'globalThis', 'self', 'document', 'navigator'])
const eventTargets = new Set(['window', 'globalThis', 'self', 'document'])
const inputEvent = /^(?:key(?:down|press|up)|(?:got|lost)pointercapture|(?:pointer|mouse|touch)\w+|(?:aux|dbl)?click|contextmenu|wheel|beforeinput|input|composition(?:start|update|end))$/i
const timers = new Set(['setTimeout', 'setInterval'])
const htmlProperties = new Set(['innerHTML', 'outerHTML', 'insertAdjacentHTML', 'dangerouslySetInnerHTML'])
const network = new Set(['fetch', 'XMLHttpRequest', 'WebSocket', 'WebTransport', 'EventSource', 'RTCPeerConnection', 'sendBeacon'])
const storage = new Set(['localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'cookieStore'])
const hostSelector = /\[\s*data-[\w-]+\b/i
// Decision 001 and 002 (docs/review/decisions/). Pseudo-element rules draw
// Blueline's own generated content; they never style the host element itself.
const speechTail = new Set([
  'content', 'position', 'right', 'bottom', 'width', 'height', 'background', 'clip-path', 'pointer-events', 'z-index',
])
const hostStyleProperties = new Map([
  ["[data-slot='aui_user-message-root']", new Set([
    'display', 'justify-content', 'background', 'border', 'border-radius', 'padding',
    'max-width', 'width', 'margin-inline-start', 'box-shadow',
    '--dt-user-bubble', '--ui-stroke-tertiary', '--ui-stroke-secondary',
  ])],
  ["[data-slot='aui_user-message-root']::before", speechTail],
  ["[data-slot='aui_user-message-root']::after", speechTail],
  ["[data-slot='aui_user-bubble-actions']", new Set(['border-radius', 'background'])],
  ["[data-slot='composer-surface']", new Set([
    'border-radius', 'border', 'box-shadow', 'background', 'min-height', 'grid-template-rows', 'grid-auto-rows',
  ])],
  // Decision 003: raised cards (menus, dialogs, overlays) keep an opaque surface
  // while the chat surface goes transparent over Blueline's blueprint paper.
  ['[data-glass-raised]', new Set(['--ui-chat-surface-background', '--ui-sidebar-surface-background', '--ui-editor-surface-background'])],
  ['[data-glass-opaque]', new Set(['--ui-chat-surface-background', '--ui-sidebar-surface-background', '--ui-editor-surface-background'])],
  // The two full-window shell painters the host itself clears in glass mode.
  ['[data-contrib-shell]', new Set(['background-color'])],
  ["[data-slot='sidebar-wrapper']", new Set(['background-color'])],
  ["[data-slot='aui_assistant-message-content']::before", new Set([
    'content', 'display', 'font-family', 'font-style', 'font-weight', 'font-size', 'line-height',
    'color', 'margin-bottom', 'letter-spacing',
  ])],
])
// Values a property may take when the property itself can hide, move or overlay.
const hostStyleValues = new Map([
  ['min-height', new Set(['7.5rem'])],
  ['grid-template-rows', new Set(['auto'])],
  ['grid-auto-rows', new Set(['1fr'])],
  ['display', new Set(['flex', 'block'])],
  ['position', new Set(['absolute'])],
  ['pointer-events', new Set(['none'])],
  ['background-color', new Set(['transparent', 'transparent !important'])],
])
// A whole rule whose selector is exactly one approved entry (optionally with a
// ::before/::after pseudo-element). Anything compound stays a host selector.
const approvedRule = /(^|[{}\n])[\t ]*(\[data-[a-z-]+(?:='[^']+')?\](?:::(?:before|after))?)\s*\{([^{}]*)\}/g
let approvedSelectors
const scriptTag = /<script\b/i
const remoteCss = /@import\b|url\(\s*['"]?(?:https?:)?\/\//i
const remoteUrl = /(?:^|\s)(?:https?:)?\/\//i
const urlProperties = new Set(['src', 'href', 'srcSet', 'poster', 'xlinkHref'])
const domRead = new Set(['addEventListener', 'removeEventListener', 'visibilityState', 'hidden', 'hasFocus'])
const maximumBytes = 600_000
const issues = new Set()

function access(node) {
  if (ts.isPropertyAccessExpression(node)) return [node.expression, node.name.text]
  if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) {
    return [node.expression, node.argumentExpression.text]
  }
  return []
}

function globalName(node) {
  if (!node) return
  node = ts.skipOuterExpressions(node)
  if (ts.isIdentifier(node)) return node.text
  const [receiver, name] = access(node)
  if (receiver && globals.has(globalName(receiver))) return name
}

function enclosingExpression(node) {
  while (node.parent && ts.isParenthesizedExpression(node.parent)) node = node.parent
  return node
}

function isStringExpression(node) {
  if (!node) return false
  const expression = ts.skipOuterExpressions(node)
  return ts.isStringLiteralLike(expression) || ts.isTemplateExpression(expression) ||
    (ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.PlusToken &&
      (isStringExpression(expression.left) || isStringExpression(expression.right)))
}

function propertyKey(node) {
  if (!node) return
  if (ts.isComputedPropertyName(node) && ts.isStringLiteralLike(node.expression)) return node.expression.text
  if (ts.isIdentifier(node) || ts.isStringLiteralLike(node)) return node.text
}

function usesPrototype(node) {
  const [receiver, name] = access(node)
  return Boolean(receiver && (name === 'prototype' || usesPrototype(receiver)))
}

function checkHostStyles(value, report) {
  return value.replace(approvedRule, (rule, boundary, selector, block) => {
    const allowed = hostStyleProperties.get(selector)
    if (!allowed || !approvedSelectors.has(selector)) return rule
    for (const declaration of block.split(';').map(value => value.trim()).filter(Boolean)) {
      const field = declaration.match(/^([a-z-]+)\s*:\s*(.+)$/is)
      const property = field?.[1].toLowerCase()
      const cssValue = field?.[2].trim().toLowerCase()
      const values = hostStyleValues.get(property)
      const pseudo = selector.includes('::')
      if (!allowed.has(property) || (values && !values.has(cssValue)) ||
        (property === 'display' && (pseudo ? cssValue !== 'block' : cssValue !== 'flex')) ||
        (property === 'content' && selector.startsWith("[data-slot='aui_user-message-root']") && !/^(""|'')$/.test(cssValue)) ||
        ((property === 'width' || property === 'max-width') && !pseudo && /^0(?:[a-z%]+)?(?:\s|$)/.test(cssValue))) {
        report(`Forbidden host style declaration on ${selector}: ${declaration}`)
      }
    }
    // Leave declarations available for the other host selector and CSS rules.
    return boundary + '{' + block + '}'
  })
}

function checkText(value, report) {
  if (hostSelector.test(checkHostStyles(value, report))) report('Host markup selector is outside the SDK')
  if (scriptTag.test(value)) report('Script tag insertion is forbidden')
  if (remoteCss.test(value)) report('CSS imports and remote assets are forbidden')
}

function scanBundle(content) {
  const source = ts.createSourceFile(entry, content, ts.ScriptTarget.ESNext, true, ts.ScriptKind.JS)
  for (const diagnostic of source.parseDiagnostics) {
    const { line } = source.getLineAndCharacterOfPosition(diagnostic.start ?? 0)
    issues.add(`${entry}:${line + 1}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')}`)
  }

  function inspect(node) {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
    const report = message => issues.add(`${entry}:${line + 1}: ${message}`)

    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const specifier = node.moduleSpecifier
      if (specifier && (!ts.isStringLiteral(specifier) || !allowedImports.has(specifier.text))) {
        report(`Import is outside the allowlist: ${specifier.getText(source)}`)
      }
    }
    if (ts.isImportEqualsDeclaration(node)) report('CommonJS imports are forbidden')

    if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
      const callee = ts.skipOuterExpressions(node.expression)
      const name = globalName(callee)
      const [, member] = access(callee)
      const firstArg = node.arguments?.[0]
      if (callee.kind === ts.SyntaxKind.ImportKeyword) report('Dynamic import is forbidden')
      if (name === 'require') report('CommonJS imports are forbidden')
      if (network.has(name) || member === 'rest' || member === 'socket') report('Network calls are forbidden')
      if (timers.has(member ?? name) && isStringExpression(firstArg)) report('String timer callbacks are forbidden')
      const scopedTarget = member === 'addEventListener' && eventTargets.has(globalName(firstArg))
      if (name === 'addEventListener' || scopedTarget) {
        const argument = node.arguments?.[scopedTarget ? 1 : 0]
        const event = argument && ts.skipOuterExpressions(argument)
        if (!event || !ts.isStringLiteralLike(event) || inputEvent.test(event.text)) {
          report('Global input event listeners and nonliteral global event types are forbidden')
        }
      }
      if (member === 'setPrototypeOf' || (firstArg && usesPrototype(firstArg) &&
        ['assign', 'defineProperties', 'defineProperty', 'set', 'deleteProperty'].includes(member))) {
        report('Prototype modification is forbidden')
      }
      if (firstArg && ts.isStringLiteralLike(firstArg) && /^script$/i.test(firstArg.text) &&
        ['createElement', 'jsx', 'jsxs', '_jsx', '_jsxs'].includes(member ?? name)) {
        report('Script tag insertion is forbidden')
      }
    }

    if (ts.isBinaryExpression(node) && node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
      node.operatorToken.kind <= ts.SyntaxKind.LastAssignment && usesPrototype(node.left)) {
      report('Prototype modification is forbidden')
    }
    if (ts.isDeleteExpression(node) || ts.isPostfixUnaryExpression(node) || ts.isPrefixUnaryExpression(node)) {
      const operand = ts.isDeleteExpression(node) ? node.expression : node.operand
      if (usesPrototype(operand) && (ts.isDeleteExpression(node) ||
        node.operator === ts.SyntaxKind.PlusPlusToken || node.operator === ts.SyntaxKind.MinusMinusToken)) {
        report('Prototype modification is forbidden')
      }
    }

    const [receiver, name] = access(node)
    const identifier = ts.isIdentifier(node) &&
      (node.parent.name !== node || ts.isShorthandPropertyAssignment(node.parent)) ? node.text : undefined
    const browserName = identifier ?? (receiver && globalName(node))
    if (browserName === 'Function' || browserName === 'eval') report('Dynamic code evaluation is forbidden')
    if (browserName === 'MutationObserver') report('MutationObserver is forbidden')
    if (browserName === 'document') {
      const expression = enclosingExpression(node)
      const [target, member] = access(expression.parent)
      if (target !== expression) report('Using the host document as a value is forbidden')
      else if (!domRead.has(member)) report('Host document access is outside the SDK')
    }
    if (browserName === 'addEventListener') {
      const expression = enclosingExpression(node)
      if (!ts.isCallExpression(expression.parent) || expression.parent.expression !== expression) {
        report('Using a global event listener method as a value is forbidden')
      }
    }
    if (receiver && eventTargets.has(globalName(receiver)) && /^on/i.test(name) && inputEvent.test(name.slice(2))) {
      report('Global input event handlers are forbidden')
    }
    const property = ts.isIdentifier(node) ? node.text : name
    if (property === 'hermesDesktop') report('The raw Hermes desktop bridge is forbidden')
    if (storage.has(property)) report('Only ctx.storage may persist plugin settings')
    const key = ts.isBindingElement(node) ? propertyKey(node.propertyName ?? node.name) : propertyKey(node.name)
    if (htmlProperties.has(name) || htmlProperties.has(key)) {
      report('Raw HTML APIs are forbidden')
    }

    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) checkText(node.text, report)
    if (ts.isPropertyAssignment(node) && urlProperties.has(key) &&
      ts.isStringLiteralLike(node.initializer) && remoteUrl.test(node.initializer.text)) {
      report('Remote assets and links are forbidden')
    }
    ts.forEachChild(node, inspect)
  }

  inspect(source)
}

async function scanStyles(directory) {
  for (const item of await readdir(join(root, directory), { withFileTypes: true })) {
    const filename = join(directory, item.name)
    if (item.isDirectory()) {
      await scanStyles(filename)
    } else if (item.isFile() && item.name.endsWith('.css')) {
      const content = await readFile(join(root, filename), 'utf8')
      const css = content.replace(/\/\*[\s\S]*?\*\//g, '')
      checkText(css, message => issues.add(`${filename}: ${message}`))
    }
  }
}

try {
  const allowlist = await readFile(join(root, 'scripts/compliance-allowlist.json'), 'utf8')
    .catch(error => {
      if (error.code === 'ENOENT') return '[]'
      throw error
    })
  approvedSelectors = new Set(JSON.parse(allowlist))
  const bundle = await readFile(join(root, entry))
  if (!bundle.length) issues.add(`${entry}: Bundle is empty`)
  if (bundle.length > maximumBytes) issues.add(`${entry}: ${bundle.length} bytes exceeds ${maximumBytes}`)
  scanBundle(bundle.toString('utf8'))
  await scanStyles('src')
  await scanStyles('desktop')
  if (issues.size) {
    for (const issue of issues) console.error(issue)
    process.exitCode = 1
  } else {
    console.log(`Blueline compliance passed (${entry}: ${bundle.length} / ${maximumBytes} bytes).`)
  }
} catch (error) {
  console.error(`Blueline compliance could not run: ${error.message}`)
  process.exitCode = 1
}
