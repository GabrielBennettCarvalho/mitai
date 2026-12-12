const COLOURS = 5

/** One of the title colours from tokens.css. The same name always gets the same one. */
export function titleColour(name: string): string {
  let sum = 0
  for (const character of name) sum += character.codePointAt(0) ?? 0
  return `var(--title-${(sum % COLOURS) + 1})`
}
