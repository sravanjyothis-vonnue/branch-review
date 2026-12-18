import type { DiffViewMode } from '../../types/diff';
import type { BranchComparison } from '../../types/review';
import type { AppActions } from '../actions';
import { VIEW_MODE_OPTIONS } from '../constants';
import { h } from '../dom';
import type { Child } from '../dom';
import type { ViewState } from '../state';
import { describeHead } from '../utils/branches';
import { renderBasePicker } from './basePicker';

function renderStats(comparison: BranchComparison): HTMLElement {
  const { aheadBehind, files, totals } = comparison;

  return h(
    'div',
    { className: 'stats' },
    h('span', {}, `${aheadBehind.ahead} ahead`),
    h('span', {}, `${aheadBehind.behind} behind`),
    h('span', {}, `${files.length} ${files.length === 1 ? 'file' : 'files'}`),
    h('span', { className: 'additions' }, `+${totals.additions}`),
    h('span', { className: 'deletions' }, `−${totals.deletions}`),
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

/** Current branch, base picker and refresh on the left; summary and view mode on the right. */
export function buildTopbar(state: ViewState, actions: AppActions): Child[] {
  const { repository, comparison } = state;

  if (repository === null) {
    return [];
  }

  return [
    h(
      'div',
      { className: 'topbar-group' },
      h('span', { className: 'branch-pill', title: 'Current branch' }, describeHead(repository.head)),
      h('span', { className: 'muted' }, 'into'),
      renderBasePicker(state, actions),
      h('button', { className: 'icon-button', type: 'button', title: 'Refresh', disabled: state.isLoading, onclick: () => actions.onRefresh() }, '↻'),
      state.isLoading && h('span', { className: 'muted' }, 'Loading…'),
    ),
    comparison !== null &&
      h('div', { className: 'topbar-group' }, renderStats(comparison), renderViewModeToggle(state.viewMode, actions.onChangeViewMode)),
  ];
}
