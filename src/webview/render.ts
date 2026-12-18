import type { DiffViewMode } from '../types/diff';
import type { RepositoryInfo } from '../types/messages';
import type { BranchComparison, BranchRef, ChangedFile, HeadState } from '../types/review';
import { renderDiffSection } from './components/diffSection';
import { BASE_PLACEHOLDER_LABEL, SHORT_SHA_LENGTH, STATUS_BADGES, VIEW_MODE_OPTIONS } from './constants';
import { compact, h } from './dom';
import type { ViewState } from './state';
import { describeFilePath, fileAnchorId } from './utils/files';

export interface RenderActions {
  onSelectBase(baseFullRef: string): void;
  onRefresh(): void;
  onToggleFile(path: string): void;
  onChangeViewMode(viewMode: DiffViewMode): void;
}

/** Rebuilds the whole page from state. Simple and predictable at this size. */
export function render(root: HTMLElement, state: ViewState, actions: RenderActions): void {
  const { repository, comparison, errorMessage, isLoading } = state;

  root.replaceChildren(
    ...compact([
      repository && renderHeader(repository, state, actions),
      errorMessage ? h('div', { className: 'banner banner-error' }, errorMessage) : null,
      comparison && renderWarnings(comparison),
      comparison && renderSummary(comparison, state.viewMode, actions),
      comparison && renderFileIndex(comparison.files),
      comparison && renderDiffSection({ files: comparison.files, ...state, onToggleFile: actions.onToggleFile }),
      !comparison && !errorMessage && repository && !isLoading && h('p', { className: 'muted' }, 'Select a base branch to start the review.'),
      isLoading && h('p', { className: 'muted' }, 'Loading…'),
    ]),
  );
}

function describeHead(head: HeadState): string {
  switch (head.kind) {
    case 'branch':
      return head.branchName;
    case 'detached':
      return `Detached HEAD (${head.commitSha.slice(0, SHORT_SHA_LENGTH)})`;
    case 'unborn':
      return `${head.branchName} (no commits yet)`;
  }
}

function isCurrentBranch(branch: BranchRef, head: HeadState): boolean {
  return head.kind !== 'detached' && branch.kind === 'local' && branch.name === head.branchName;
}

function renderBranchGroup(label: string, branches: BranchRef[], selectedFullRef: string | null): HTMLOptGroupElement {
  return h(
    'optgroup',
    { label },
    ...branches.map((branch) => h('option', { value: branch.fullRef, selected: branch.fullRef === selectedFullRef }, branch.name)),
  );
}

function renderHeader(repository: RepositoryInfo, state: ViewState, actions: RenderActions): HTMLElement {
  const selectableBranches = repository.branches.filter((branch) => !isCurrentBranch(branch, repository.head));
  const localBranches = selectableBranches.filter((branch) => branch.kind === 'local');
  const remoteBranches = selectableBranches.filter((branch) => branch.kind === 'remote');

  const baseSelect = h(
    'select',
    { className: 'base-select', onchange: () => actions.onSelectBase(baseSelect.value) },
    h('option', { value: '', disabled: true, selected: state.selectedBaseFullRef === null }, BASE_PLACEHOLDER_LABEL),
    localBranches.length > 0 && renderBranchGroup('Local', localBranches, state.selectedBaseFullRef),
    remoteBranches.length > 0 && renderBranchGroup('Remote', remoteBranches, state.selectedBaseFullRef),
  );

  return h(
    'header',
    { className: 'header' },
    h('span', { className: 'branch-label' }, describeHead(repository.head)),
    h('span', { className: 'muted' }, 'into'),
    baseSelect,
    h('button', { className: 'button', disabled: state.isLoading, onclick: () => actions.onRefresh() }, 'Refresh'),
  );
}

function renderWarnings(comparison: BranchComparison): HTMLElement {
  const { aheadBehind, mergeBaseSha, isShallowRepository } = comparison;

  return h(
    'div',
    { className: 'warnings' },
    mergeBaseSha === null && h('div', { className: 'banner banner-warning' }, 'These branches share no common history, so no file changes can be shown.'),
    aheadBehind.behind > 0 && h('div', { className: 'banner banner-warning' }, `The base branch has ${aheadBehind.behind} commit(s) that this branch does not include.`),
    isShallowRepository && h('div', { className: 'banner banner-warning' }, 'This is a shallow clone. History may be incomplete.'),
  );
}

function renderViewModeToggle(current: DiffViewMode, onChange: (viewMode: DiffViewMode) => void): HTMLElement {
  return h(
    'div',
    { className: 'toggle-group' },
    ...VIEW_MODE_OPTIONS.map(({ mode, label }) =>
      h('button', { className: mode === current ? 'toggle toggle-active' : 'toggle', type: 'button', onclick: () => onChange(mode) }, label),
    ),
  );
}

function renderSummary(comparison: BranchComparison, viewMode: DiffViewMode, actions: RenderActions): HTMLElement {
  const { aheadBehind, files, totals } = comparison;

  return h(
    'section',
    { className: 'summary' },
    h('span', {}, `${aheadBehind.ahead} ahead, ${aheadBehind.behind} behind`),
    h('span', {}, `${files.length} file(s) changed`),
    h('span', { className: 'additions' }, `+${totals.additions}`),
    h('span', { className: 'deletions' }, `−${totals.deletions}`),
    renderViewModeToggle(viewMode, actions.onChangeViewMode),
  );
}

/** Compact list of changed files. Clicking a row scrolls to that file's diff. */
function renderFileIndex(files: ChangedFile[]): HTMLElement {
  return h(
    'ul',
    { className: 'file-list' },
    ...files.map((file, index) =>
      h(
        'li',
        {
          className: 'file-row',
          onclick: () => document.getElementById(fileAnchorId(index))?.scrollIntoView({ block: 'start' }),
        },
        h('span', { className: `badge badge-${file.status}` }, STATUS_BADGES[file.status]),
        h('span', { className: 'file-path' }, describeFilePath(file)),
        h('span', { className: 'muted' }, file.isBinary ? 'binary' : `+${file.additions ?? 0} −${file.deletions ?? 0}`),
      ),
    ),
  );
}
