import { compact } from './dom';
import type { Child } from './dom';
import type { ViewState } from './state';

/**
 * A region is a fixed container whose content is rebuilt only when the parts of the state
 * it depends on change. Typing in the file search therefore never rebuilds the diffs.
 */
export interface Region {
  update(state: ViewState): void;
}

interface FocusSnapshot {
  focusId: string;
  selectionStart: number | null;
  selectionEnd: number | null;
}

/** Marks an input so it keeps keyboard focus and caret position when its region is rebuilt. */
export function setFocusId(element: HTMLElement, focusId: string): void {
  element.dataset.focusId = focusId;
}

function captureFocus(container: HTMLElement): FocusSnapshot | null {
  const activeElement = document.activeElement;

  if (!(activeElement instanceof HTMLInputElement) || !container.contains(activeElement)) {
    return null;
  }

  const focusId = activeElement.dataset.focusId;

  if (focusId === undefined) {
    return null;
  }

  return { focusId, selectionStart: activeElement.selectionStart, selectionEnd: activeElement.selectionEnd };
}

function restoreFocus(container: HTMLElement, snapshot: FocusSnapshot | null): void {
  if (snapshot === null) {
    return;
  }

  const input = container.querySelector<HTMLInputElement>(`[data-focus-id="${snapshot.focusId}"]`);

  if (input !== null) {
    input.focus();
    input.setSelectionRange(snapshot.selectionStart, snapshot.selectionEnd);
  }
}

function haveSameValues(previous: readonly unknown[], next: readonly unknown[]): boolean {
  return previous.length === next.length && previous.every((value, index) => Object.is(value, next[index]));
}

export function createRegion(
  container: HTMLElement,
  build: (state: ViewState) => Child[],
  getDependencies: (state: ViewState) => readonly unknown[],
): Region {
  let previousDependencies: readonly unknown[] | null = null;

  return {
    update(state) {
      const dependencies = getDependencies(state);

      if (previousDependencies !== null && haveSameValues(previousDependencies, dependencies)) {
        return;
      }

      previousDependencies = dependencies;
      const focusSnapshot = captureFocus(container);
      container.replaceChildren(...compact(build(state)));
      restoreFocus(container, focusSnapshot);
    },
  };
}
