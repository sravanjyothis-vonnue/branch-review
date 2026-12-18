import type { DiffViewMode } from '../types/diff';
import { CLOSED_BASE_PICKER } from './state';
import type { ViewState } from './state';
import { getVisibleBaseOptions } from './utils/branches';

/** Pure state changes caused by the user (as opposed to messages from the extension). */

export function withSelectedBase(state: ViewState, baseFullRef: string): ViewState {
  return { ...state, selectedBaseFullRef: baseFullRef };
}

export function withViewMode(state: ViewState, viewMode: DiffViewMode): ViewState {
  return { ...state, viewMode };
}

export function toggleFileCollapsed(state: ViewState, path: string): ViewState {
  const collapsedPaths = new Set(state.collapsedPaths);

  if (!collapsedPaths.delete(path)) {
    collapsedPaths.add(path);
  }

  return { ...state, collapsedPaths };
}

/** Marks a file as the one being looked at, and makes sure its diff is expanded. */
export function selectFile(state: ViewState, path: string): ViewState {
  const collapsedPaths = new Set(state.collapsedPaths);
  collapsedPaths.delete(path);

  return { ...state, activeFilePath: path, collapsedPaths };
}

export function withFileFilter(state: ViewState, fileFilter: string): ViewState {
  return { ...state, fileFilter };
}

export function toggleDirectory(state: ViewState, directoryPath: string): ViewState {
  const collapsedDirectories = new Set(state.collapsedDirectories);

  if (!collapsedDirectories.delete(directoryPath)) {
    collapsedDirectories.add(directoryPath);
  }

  return { ...state, collapsedDirectories };
}

/** Opens the base branch picker with the current base pre-highlighted. */
export function openBasePicker(state: ViewState): ViewState {
  const options = getVisibleBaseOptions(state.repository, '');
  const selectedIndex = options.findIndex((branch) => branch.fullRef === state.selectedBaseFullRef);

  return { ...state, basePicker: { isOpen: true, query: '', highlightedIndex: Math.max(selectedIndex, 0) } };
}

export function closeBasePicker(state: ViewState): ViewState {
  return { ...state, basePicker: CLOSED_BASE_PICKER };
}

export function withBasePickerQuery(state: ViewState, query: string): ViewState {
  return { ...state, basePicker: { isOpen: true, query, highlightedIndex: 0 } };
}

/** Moves the highlight up or down, wrapping around at both ends. */
export function moveBasePickerHighlight(state: ViewState, delta: number): ViewState {
  const optionCount = getVisibleBaseOptions(state.repository, state.basePicker.query).length;

  if (optionCount === 0) {
    return state;
  }

  const highlightedIndex = (state.basePicker.highlightedIndex + delta + optionCount) % optionCount;
  return { ...state, basePicker: { ...state.basePicker, highlightedIndex } };
}

export function chooseBase(state: ViewState, baseFullRef: string): ViewState {
  return { ...withSelectedBase(state, baseFullRef), basePicker: CLOSED_BASE_PICKER };
}
