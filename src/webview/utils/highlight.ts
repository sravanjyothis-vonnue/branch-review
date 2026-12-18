import { h } from '../dom';
import { findMatchRanges } from '../search';

/** Splits `text` into plain parts and `<mark>` parts wherever a search term matches. */
export function highlightText(text: string, terms: readonly string[]): Array<Node | string> {
  const ranges = findMatchRanges(text, terms);

  if (ranges.length === 0) {
    return [text];
  }

  const parts: Array<Node | string> = [];
  let cursor = 0;

  for (const { start, end } of ranges) {
    if (start > cursor) {
      parts.push(text.slice(cursor, start));
    }
    parts.push(h('mark', { className: 'match' }, text.slice(start, end)));
    cursor = end;
  }

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return parts;
}
