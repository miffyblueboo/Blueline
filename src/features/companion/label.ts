// The assistant label in the theme reads this variable, so replies are signed
// with the companion's name instead of a fixed "Hermes". Control characters
// are dropped and quotes/backslashes escaped so a name stays one CSS string.
export function labelCSS(name: string) {
  const quoted = Array.from(name).filter(char => char >= ' ' && char !== '\u007f').join('').replace(/["\\]/g, '\\$&')
  return ':root { --bl-companion-label: "' + quoted + '"; }'
}
