import type { DiffViewMode } from '../types/diff';

/** Everything the user can do in the UI. Wired to state changes and messages in `main.ts`. */
export interface AppActions {
  onSelectBase(baseFullRef: string): void;
  onRefresh(): void;
  onToggleFile(path: string): void;
  onChangeViewMode(viewMode: DiffViewMode): void;
  onChangeFileFilter(query: string): void;
  onToggleDirectory(directoryPath: string): void;
  onSelectFile(path: string, index: number): void;
  onOpenBasePicker(): void;
  onCloseBasePicker(): void;
  onChangeBasePickerQuery(query: string): void;
  onMoveBasePickerHighlight(delta: number): void;
  onChooseHighlightedBase(): void;
}
