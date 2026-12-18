import type { AppActions } from '../actions';
import { h } from '../dom';
import type { Child } from '../dom';
import { buildFileTree } from '../fileTree';
import type { IndexedFile } from '../fileTree';
import { setFocusId } from '../regions';
import { filterByTerms, parseSearchTerms } from '../search';
import type { ViewState } from '../state';
import { renderFileTree } from './fileTree';

export const FILE_SEARCH_FOCUS_ID = 'file-search';
const TREE_FILE_SELECTOR = '.tree-file';

function handleSearchKey(event: KeyboardEvent, fileFilter: string, matches: readonly IndexedFile[], actions: AppActions): void {
  switch (event.key) {
    case 'Escape':
      if (fileFilter.length > 0) {
        actions.onChangeFileFilter('');
      }
      break;
    case 'Enter': {
      const firstMatch = matches[0];
      if (firstMatch !== undefined) {
        actions.onSelectFile(firstMatch.file.path, firstMatch.index);
      }
      break;
    }
    case 'ArrowDown':
      event.preventDefault();
      document.querySelector<HTMLElement>(TREE_FILE_SELECTOR)?.focus();
      break;
  }
}

function renderSearchBox(fileFilter: string, matches: readonly IndexedFile[], actions: AppActions): HTMLElement {
  const input = h('input', {
    className: 'search-input',
    type: 'text',
    placeholder: 'Search files…',
    value: fileFilter,
    autocomplete: 'off',
    spellcheck: false,
    oninput: (event) => actions.onChangeFileFilter((event.target as HTMLInputElement).value),
    onkeydown: (event) => handleSearchKey(event, fileFilter, matches, actions),
  });
  setFocusId(input, FILE_SEARCH_FOCUS_ID);

  return h(
    'div',
    { className: 'search-box' },
    input,
    fileFilter.length > 0 &&
      h('button', { className: 'search-clear', type: 'button', title: 'Clear search', onclick: () => actions.onChangeFileFilter('') }, '✕'),
  );
}

/** Search box plus the changed files grouped by folder. Every term must match the path. */
export function buildSidebar(state: ViewState, actions: AppActions): Child[] {
  const { comparison, fileFilter } = state;

  if (comparison === null || comparison.files.length === 0) {
    return [];
  }

  const terms = parseSearchTerms(fileFilter);
  const allEntries = comparison.files.map((file, index) => ({ file, index }));
  const matches = filterByTerms(allEntries, terms, ({ file }) => `${file.path} ${file.oldPath ?? ''}`);
  const total = allEntries.length;

  return [
    renderSearchBox(fileFilter, matches, actions),
    h('p', { className: 'sidebar-meta muted' }, terms.length === 0 ? `${total} changed` : `${matches.length} of ${total} files`),
    matches.length === 0
      ? h('p', { className: 'sidebar-empty muted' }, `No files match "${fileFilter.trim()}".`)
      : renderFileTree({
          nodes: buildFileTree(matches),
          terms,
          isFiltering: terms.length > 0,
          collapsedDirectories: state.collapsedDirectories,
          activePath: state.activeFilePath,
          onToggleDirectory: actions.onToggleDirectory,
          onSelectFile: actions.onSelectFile,
        }),
  ];
}
