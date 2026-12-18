import type { DiffHunk, DiffLine } from '../../types/diff';
import { buildSideBySideRows } from '../diffRows';
import type { SideBySideRow } from '../diffRows';
import { h } from '../dom';

const LINE_MARKERS: Readonly<Record<DiffLine['type'], string>> = {
  context: ' ',
  added: '+',
  deleted: '-',
  noNewlineAtEof: '',
};

const INLINE_COLUMN_COUNT = 3;
const SIDE_BY_SIDE_COLUMN_COUNT = 4;

function lineKind(line: DiffLine | null): string {
  return `diff-${line?.type ?? 'empty'}`;
}

function renderLineNumberCell(lineNumber: number | null, line: DiffLine | null): HTMLTableCellElement {
  return h('td', { className: `line-number ${lineKind(line)}` }, lineNumber === null ? '' : String(lineNumber));
}

function renderCodeCell(line: DiffLine | null): HTMLTableCellElement {
  if (line === null) {
    return h('td', { className: 'code-cell diff-empty' });
  }

  return h('td', { className: `code-cell ${lineKind(line)}` }, h('span', { className: 'marker' }, LINE_MARKERS[line.type]), line.content);
}

function renderHunkHeaderRow(header: string, columnCount: number): HTMLTableRowElement {
  return h('tr', { className: 'hunk-header' }, h('td', { colSpan: columnCount }, header));
}

function renderColumnGroup(numberColumnsFirst: boolean): HTMLTableColElement {
  const numberColumn = (): HTMLTableColElement => h('col', { className: 'col-number' });

  return h(
    'colgroup',
    {},
    ...(numberColumnsFirst ? [numberColumn(), numberColumn(), h('col')] : [numberColumn(), h('col'), numberColumn(), h('col')]),
  ) as unknown as HTMLTableColElement;
}

function renderInlineRow(line: DiffLine): HTMLTableRowElement {
  return h(
    'tr',
    {},
    renderLineNumberCell(line.oldLineNumber, line),
    renderLineNumberCell(line.newLineNumber, line),
    renderCodeCell(line),
  );
}

function renderSideBySideRow(row: SideBySideRow): HTMLTableRowElement {
  return h(
    'tr',
    {},
    renderLineNumberCell(row.left?.oldLineNumber ?? null, row.left),
    renderCodeCell(row.left),
    renderLineNumberCell(row.right?.newLineNumber ?? null, row.right),
    renderCodeCell(row.right),
  );
}

/** One column of code with old and new line numbers, like GitLab's "Inline" view. */
export function renderInlineDiff(hunks: readonly DiffHunk[]): HTMLTableElement {
  const rows = hunks.flatMap((hunk) => [
    renderHunkHeaderRow(hunk.header, INLINE_COLUMN_COUNT),
    ...hunk.lines.map(renderInlineRow),
  ]);

  return h('table', { className: 'diff-table diff-inline' }, renderColumnGroup(true), h('tbody', {}, ...rows));
}

/** Old code on the left, new code on the right, like GitLab's "Side-by-side" view. */
export function renderSideBySideDiff(hunks: readonly DiffHunk[]): HTMLTableElement {
  const rows = hunks.flatMap((hunk) => [
    renderHunkHeaderRow(hunk.header, SIDE_BY_SIDE_COLUMN_COUNT),
    ...buildSideBySideRows(hunk.lines).map(renderSideBySideRow),
  ]);

  return h('table', { className: 'diff-table diff-side-by-side' }, renderColumnGroup(false), h('tbody', {}, ...rows));
}
