import type { BranchRef } from '../../types/review';
import type { AppActions } from '../actions';
import { BASE_PLACEHOLDER_LABEL } from '../constants';
import { h } from '../dom';
import type { Child } from '../dom';
import { setFocusId } from '../regions';
import { parseSearchTerms } from '../search';
import type { ViewState } from '../state';
import { findBranch, getVisibleBaseOptions } from '../utils/branches';
import { highlightText } from '../utils/highlight';

export const BASE_SEARCH_FOCUS_ID = 'base-search';

function handlePickerKey(event: KeyboardEvent, actions: AppActions): void {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      actions.onMoveBasePickerHighlight(1);
      break;
    case 'ArrowUp':
      event.preventDefault();
      actions.onMoveBasePickerHighlight(-1);
      break;
    case 'Enter':
      event.preventDefault();
      actions.onChooseHighlightedBase();
      break;
    case 'Escape':
      event.preventDefault();
      actions.onCloseBasePicker();
      break;
  }
}

function renderOption(branch: BranchRef, index: number, state: ViewState, terms: readonly string[], actions: AppActions): HTMLElement {
  const classNames = ['picker-option'];

  if (index === state.basePicker.highlightedIndex) {
    classNames.push('is-highlighted');
  }
  if (branch.fullRef === state.selectedBaseFullRef) {
    classNames.push('is-selected');
  }

  return h(
    'button',
    { className: classNames.join(' '), type: 'button', title: branch.fullRef, onclick: () => actions.onSelectBase(branch.fullRef) },
    ...highlightText(branch.name, terms),
  );
}

/** Options in display order, with a "Local" / "Remote" heading wherever the kind changes. */
function renderOptionList(state: ViewState, options: readonly BranchRef[], actions: AppActions): Child[] {
  if (options.length === 0) {
    return [h('p', { className: 'picker-empty muted' }, `No branches match "${state.basePicker.query.trim()}".`)];
  }

  const terms = parseSearchTerms(state.basePicker.query);
  const rows: Child[] = [];
  let previousKind: BranchRef['kind'] | null = null;

  options.forEach((branch, index) => {
    if (branch.kind !== previousKind) {
      rows.push(h('div', { className: 'picker-group muted' }, branch.kind === 'local' ? 'Local' : 'Remote'));
      previousKind = branch.kind;
    }
    rows.push(renderOption(branch, index, state, terms, actions));
  });

  return rows;
}

function renderPopover(state: ViewState, actions: AppActions): HTMLElement {
  const options = getVisibleBaseOptions(state.repository, state.basePicker.query);

  const searchInput = h('input', {
    className: 'picker-search',
    type: 'text',
    placeholder: 'Search branches…',
    value: state.basePicker.query,
    autocomplete: 'off',
    spellcheck: false,
    oninput: (event) => actions.onChangeBasePickerQuery((event.target as HTMLInputElement).value),
    onkeydown: (event) => handlePickerKey(event, actions),
  });
  setFocusId(searchInput, BASE_SEARCH_FOCUS_ID);

  return h(
    'div',
    { className: 'picker-popover' },
    searchInput,
    h('div', { className: 'picker-list' }, ...renderOptionList(state, options, actions)),
  );
}

/** A button that opens a searchable list of base branches, replacing the plain dropdown. */
export function renderBasePicker(state: ViewState, actions: AppActions): HTMLElement {
  const selectedBranch = findBranch(state.repository, state.selectedBaseFullRef);
  const { isOpen } = state.basePicker;

  return h(
    'div',
    { className: 'picker' },
    h(
      'button',
      {
        className: 'picker-trigger',
        type: 'button',
        onclick: () => (isOpen ? actions.onCloseBasePicker() : actions.onOpenBasePicker()),
      },
      h('span', { className: selectedBranch === undefined ? 'muted' : '' }, selectedBranch?.name ?? BASE_PLACEHOLDER_LABEL),
      h('span', { className: 'caret' }, '▾'),
    ),
    isOpen && renderPopover(state, actions),
  );
}
