import assert from 'node:assert/strict'

export function assertNoNestedHas(label, sheet) {
  let hasDepth = 0
  let parenDepth = 0
  const hasStack = []
  for (let i = 0; i < sheet.length; i += 1) {
    if (sheet.startsWith(':has(', i)) {
      assert.equal(hasDepth, 0, label + ' must not emit nested :has() selectors')
      hasDepth += 1
      parenDepth += 1
      hasStack.push(parenDepth)
      i += 4
    } else if (sheet[i] === '(') {
      parenDepth += 1
    } else if (sheet[i] === ')') {
      if (hasStack.length > 0 && hasStack[hasStack.length - 1] === parenDepth) {
        hasStack.pop()
        hasDepth -= 1
      }
      parenDepth = Math.max(0, parenDepth - 1)
    }
  }
}
