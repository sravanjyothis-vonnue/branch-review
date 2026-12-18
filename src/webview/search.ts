/** Search helpers shared by the file search and the branch picker. Pure and DOM-free. */

export interface MatchRange {
  start: number;
  end: number;
}

/** Splits a query into lowercase terms. Every term must match, in any order. */
export function parseSearchTerms(query: string): string[] {
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 0);
}

export function matchesTerms(text: string, terms: readonly string[]): boolean {
  const lowercaseText = text.toLowerCase();
  return terms.every((term) => lowercaseText.includes(term));
}

/** Keeps the items whose text contains every term. No terms means nothing is filtered out. */
export function filterByTerms<T>(items: readonly T[], terms: readonly string[], getText: (item: T) => string): T[] {
  return terms.length === 0 ? [...items] : items.filter((item) => matchesTerms(getText(item), terms));
}

function mergeRanges(ranges: MatchRange[]): MatchRange[] {
  const sortedRanges = [...ranges].sort((a, b) => a.start - b.start);
  const merged: MatchRange[] = [];

  for (const range of sortedRanges) {
    const previous = merged.at(-1);

    if (previous !== undefined && range.start <= previous.end) {
      previous.end = Math.max(previous.end, range.end);
    } else {
      merged.push({ ...range });
    }
  }

  return merged;
}

/** Finds every place a term occurs in `text`, with overlapping and touching matches merged. */
export function findMatchRanges(text: string, terms: readonly string[]): MatchRange[] {
  const lowercaseText = text.toLowerCase();
  const ranges: MatchRange[] = [];

  for (const term of terms) {
    let searchFrom = 0;
    let start = lowercaseText.indexOf(term, searchFrom);

    while (start !== -1) {
      ranges.push({ start, end: start + term.length });
      searchFrom = start + term.length;
      start = lowercaseText.indexOf(term, searchFrom);
    }
  }

  return mergeRanges(ranges);
}
