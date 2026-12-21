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
