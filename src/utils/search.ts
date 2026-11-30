/**
 * Normalizes Arabic text so menu search tolerates the spelling variations
 * customers actually type (hamza forms, ta marbuta, diacritics, tatweel).
 */
export function normalizeArabic(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // harakat + tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ئ/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ة/g, 'ه')
    // Dialect spellings often end a word with ه instead of ا (شاورمه / شاورما).
    .replace(/ا(?=\s|$)/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * All query words must appear in the haystack. Leading "ال" is ignored so
 * "الشاورما" also finds "شاورما".
 */
export function matchesArabicQuery(haystack: string, query: string): boolean {
  const normalizedQuery = normalizeArabic(query);
  if (!normalizedQuery) return true;

  const normalizedHaystack = normalizeArabic(haystack);

  return normalizedQuery.split(' ').every((word) => {
    if (!word) return true;
    if (normalizedHaystack.includes(word)) return true;

    const withoutArticle =
      word.startsWith('ال') && word.length > 3 ? word.slice(2) : null;

    return withoutArticle !== null && normalizedHaystack.includes(withoutArticle);
  });
}
