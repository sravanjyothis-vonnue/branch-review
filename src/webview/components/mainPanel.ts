import type { AppActions } from '../actions';
import { h } from '../dom';
import type { Child } from '../dom';
import type { ViewState } from '../state';
import { renderDiffSection } from './diffSection';

function renderEmptyState(title: string, hint?: string): HTMLElement {
  return h('div', { className: 'empty-state' }, h('h2', {}, title), hint === undefined ? null : h('p', { className: 'muted' }, hint));
}

/** The diff area: stacked file diffs, or a message explaining why there are none. */
export function buildMain(state: ViewState, actions: AppActions): Child[] {
  const { comparison, repository, isLoading, errorMessage } = state;

  if (comparison === null) {
    if (isLoading) {
      return [renderEmptyState('Loading…')];
    }
    if (errorMessage !== null || repository === null) {
      return [];
    }
    return [renderEmptyState('Select a base branch', 'Pick the branch you plan to merge into and its changes will appear here.')];
  }

  if (comparison.files.length === 0) {
    return [renderEmptyState('No changes to review', 'This branch has nothing that the base branch does not already contain.')];
  }

  return [
    renderDiffSection({
      files: comparison.files,
      diffsByPath: state.diffsByPath,
      diffsErrorMessage: state.diffsErrorMessage,
      collapsedPaths: state.collapsedPaths,
      viewMode: state.viewMode,
      onToggleFile: actions.onToggleFile,
    }),
  ];
}
