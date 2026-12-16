import type { ExtensionToWebviewMessage, RepositoryInfo } from '../types/messages';
import type { BranchComparison } from '../types/review';

export interface ViewState {
  repository: RepositoryInfo | null;
  selectedBaseFullRef: string | null;
  comparison: BranchComparison | null;
  isLoading: boolean;
  errorMessage: string | null;
}

export function createInitialState(): ViewState {
  return {
    repository: null,
    selectedBaseFullRef: null,
    comparison: null,
    isLoading: true,
    errorMessage: null,
  };
}

/** Pure reducer: given the current state and a message from the extension, returns the next state. */
export function applyExtensionMessage(state: ViewState, message: ExtensionToWebviewMessage): ViewState {
  switch (message.type) {
    case 'loading':
      return { ...state, isLoading: true, errorMessage: null };

    case 'repositoryLoaded':
      return {
        ...state,
        repository: message.repository,
        selectedBaseFullRef: message.repository.selectedBaseFullRef,
        comparison: message.repository.selectedBaseFullRef === null ? null : state.comparison,
        isLoading: false,
      };

    case 'comparisonLoaded':
      return { ...state, comparison: message.comparison, isLoading: false, errorMessage: null };

    case 'error':
      return { ...state, comparison: null, isLoading: false, errorMessage: message.message };
  }
}

/** Reflects the user's choice immediately, before the extension has replied. */
export function withSelectedBase(state: ViewState, baseFullRef: string): ViewState {
  return { ...state, selectedBaseFullRef: baseFullRef };
}
