import type { DiffViewMode, FileDiff } from '../../types/diff';
import type { ChangedFile } from '../../types/review';
import { STATUS_BADGES } from '../constants';
import { h } from '../dom';
import { describeFilePath, fileAnchorId, isLargeDiff } from '../utils/files';
import { renderInlineDiff, renderSideBySideDiff } from './diffTable';

export interface DiffSectionProps {
  files: readonly ChangedFile[];
  diffsByPath: Readonly<Record<string, FileDiff>> | null;
  diffsErrorMessage: string | null;
  collapsedPaths: ReadonlySet<string>;
  viewMode: DiffViewMode;
  onToggleFile(path: string): void;
}

function renderMessage(text: string): HTMLElement {
  return h('p', { className: 'file-message muted' }, text);
}

function renderFileCounts(file: ChangedFile): HTMLElement {
  if (file.isBinary) {
    return h('span', { className: 'file-counts muted' }, 'binary');
  }

  return h(
    'span',
    { className: 'file-counts' },
    h('span', { className: 'additions' }, `+${file.additions ?? 0}`),
    ' ',
    h('span', { className: 'deletions' }, `−${file.deletions ?? 0}`),
  );
}

/** Folder part muted, file name bold. Renames show `old → new`. */
function renderPathLabel(file: ChangedFile): HTMLElement {
  if (file.oldPath !== null) {
    return h('span', { className: 'file-path' }, describeFilePath(file));
  }

  const nameStart = file.path.lastIndexOf('/') + 1;

  return h(
    'span',
    { className: 'file-path' },
    h('span', { className: 'muted' }, file.path.slice(0, nameStart)),
    h('strong', {}, file.path.slice(nameStart)),
  );
}

function renderFileBody(file: ChangedFile, props: DiffSectionProps): HTMLElement {
  if (props.diffsErrorMessage !== null) {
    return renderMessage('Line changes are unavailable for this file.');
  }

  if (props.diffsByPath === null) {
    return renderMessage('Loading diff…');
  }

  const diff = props.diffsByPath[file.path];

  if (diff === undefined) {
    return renderMessage('No line changes to show.');
  }

  if (diff.isBinary) {
    return renderMessage('Binary file not shown.');
  }

  if (diff.hunks.length === 0) {
    return renderMessage('No content changes (for example a pure rename or a permission change).');
  }

  return props.viewMode === 'inline' ? renderInlineDiff(diff.hunks) : renderSideBySideDiff(diff.hunks);
}

function renderFileBlock(file: ChangedFile, index: number, props: DiffSectionProps): HTMLElement {
  const isCollapsed = props.collapsedPaths.has(file.path);

  return h(
    'article',
    { className: 'file-block', id: fileAnchorId(index) },
    h(
      'button',
      { className: 'file-header', type: 'button', onclick: () => props.onToggleFile(file.path) },
      h('span', { className: 'chevron' }, isCollapsed ? '▸' : '▾'),
      h('span', { className: `badge badge-${file.status}` }, STATUS_BADGES[file.status]),
      renderPathLabel(file),
      isLargeDiff(file) && h('span', { className: 'muted' }, 'large diff'),
      renderFileCounts(file),
    ),
    !isCollapsed && h('div', { className: 'file-body' }, renderFileBody(file, props)),
  );
}

/** Every changed file with its line-by-line diff, stacked like GitLab's Changes tab. */
export function renderDiffSection(props: DiffSectionProps): HTMLElement {
  return h(
    'section',
    { className: 'diff-section' },
    props.diffsErrorMessage !== null
      ? h('div', { className: 'banner banner-error' }, `Could not load the line changes: ${props.diffsErrorMessage}`)
      : null,
    ...props.files.map((file, index) => renderFileBlock(file, index, props)),
  );
}
