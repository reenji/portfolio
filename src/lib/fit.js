// Big titles are drawn for short words: "reenji" fills the hero column. A longer title gets a
// size from its longest stretch that cannot wrap, as a data-fit bucket set at build time (the CSP
// forbids inline styles) that the CSS turns into a font size relative to the column.
// A title wraps between words and after hyphens, so both end a stretch. Capitals count wider
// than lower case.
const BUCKETS = [8, 10, 12, 14, 16, 20, 24];

export function fitBucket(text, roomy) {
  const stretches = text.trim().split(/\s+/).flatMap((word) => word.split(/(?<=-)/));
  const units = (stretch) => [...stretch].reduce((sum, character) => sum + (character !== character.toLowerCase() ? 1.2 : 1), 0);
  const longest = Math.max(0, ...stretches.map(units));
  if (longest <= roomy) return undefined;
  return String(BUCKETS.find((bucket) => bucket >= longest) ?? BUCKETS.at(-1));
}
