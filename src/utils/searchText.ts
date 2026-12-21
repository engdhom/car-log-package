// Search matching that ignores case and common Arabic spelling variants.
// Every replacement is one character for one character, so match positions stay valid in the original text.
const variants: Record<string, string> = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ة': 'ه', 'ى': 'ي' };

export function normalizeForSearch(text: string): string {
  return Array.from(text.toLowerCase(), (character) => variants[character] ?? character).join('');
}

/** Index of the query inside the text, ignoring spelling variants; -1 when absent. */
export function findMatch(text: string, query: string): number {
  if (!query) return -1;
  return normalizeForSearch(text).indexOf(normalizeForSearch(query));
}

/**
 * How well a text matches the query, for ordering results: 0 exact, 1 starts with it, 2 contains it, null no match.
 * Same rules as findMatch (case and Arabic spelling variants ignored).
 */
export function matchRank(text: string, query: string): 0 | 1 | 2 | null {
  const index = findMatch(text, query);
  if (index < 0) return null;
  if (index > 0) return 2;
  return normalizeForSearch(text).length === normalizeForSearch(query).length ? 0 : 1;
}
