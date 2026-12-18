import type { DiffViewMode, FileDiff } from '../types/diff';
import type { ExtensionToWebviewMessage, RepositoryInfo } from '../types/messages';
import type { BranchComparison, ChangedFile } from '../types/review';
import { DEFAULT_DIFF_VIEW_MODE } from './constants';
import { isLargeDiff } from './utils/files';

export interface BasePickerState {
  isOpen: boolean;
  query: string;
  highlightedIndex: number;
}

export const CLOSED_BASE_PICKER: BasePickerState = { isOpen: false, query: '', highlightedIndex: 0 };

export interface ViewState {
  repository: RepositoryInfo | null;
  selectedBaseFullRef: string | null;
  comparison: BranchComparison | null;
  /** Line-by-line diffs by file path. `null` while they are still loading. */
  diffsByPath: Readonly<Record<string, FileDiff>> | null;
  diffsErrorMessage: string | null;
  collapsedPaths: ReadonlySet<string>;
  viewMode: DiffViewMode;
  /** What the user typed into the file search box. */
  fileFilter: string;
  /** Folders collapsed in the file tree, identified by their full path. */
  collapsedDirectories: ReadonlySet<string>;
  /** The file last picked in the tree. */
  activeFilePath: string | null;
  basePicker: BasePickerState;
  isLoading: boolean;
  errorMessage: string | null;
}

export function createInitialState(): ViewState {
  return {
    repository: null,
    selectedBaseFullRef: null,
    comparison: null,
    diffsByPath: null,
    diffsErrorMessage: null,
    collapsedPaths: new Set(),
    viewMode: DEFAULT_DIFF_VIEW_MODE,
    fileFilter: '',
    collapsedDirectories: new Set(),
    activeFilePath: null,
    basePicker: CLOSED_BASE_PICKER,
    isLoading: true,
    errorMessage: null,
  };
}

function findCollapsedByDefault(files: readonly ChangedFile[]): ReadonlySet<string> {
  return new Set(files.filter(isLargeDiff).map((file) => file.path));
}

function indexDiffsByPath(diffs: readonly FileDiff[]): Record<string, FileDiff> {
  return Object.fromEntries(diffs.map((diff) => [diff.path, diff]));
}

/** Pure reducer: given the current state and a message from the extension, returns the next state. */
export function applyExtensionMessage(state: ViewState, message: ExtensionToWebviewMessage): ViewState {
  switch (message.type) {
    case 'loading':
      return { ...state, isLoading: true, errorMessage: null };

    case 'repositoryLoaded': {
      const hasSelectedBase = message.repository.selectedBaseFullRef !== null;

      return {
        ...state,
        repository: message.repository,
        selectedBaseFullRef: message.repository.selectedBaseFullRef,
        comparison: hasSelectedBase ? state.comparison : null,
        diffsByPath: hasSelectedBase ? state.diffsByPath : null,
        diffsErrorMessage: hasSelectedBase ? state.diffsErrorMessage : null,
        isLoading: false,
      };
    }

    case 'comparisonLoaded':
      return {
        ...state,
        comparison: message.comparison,
        diffsByPath: null,
        diffsErrorMessage: null,
        collapsedPaths: findCollapsedByDefault(message.comparison.files),
        activeFilePath: null,
        isLoading: false,
        errorMessage: null,
      };

    case 'diffsLoaded':
      return { ...state, diffsByPath: indexDiffsByPath(message.diffs), diffsErrorMessage: null };

    case 'diffsFailed':
      return { ...state, diffsByPath: null, diffsErrorMessage: message.message };

    case 'error':
      return {
        ...state,
        comparison: null,
        diffsByPath: null,
        diffsErrorMessage: null,
        isLoading: false,
        errorMessage: message.message,
      };
  }
}
