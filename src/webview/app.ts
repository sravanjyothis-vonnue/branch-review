import type { AppActions } from './actions';
import { BASE_SEARCH_FOCUS_ID } from './components/basePicker';
import { buildSidebar } from './components/fileSidebar';
import { buildMain } from './components/mainPanel';
import { buildNotices } from './components/notices';
import { buildTopbar } from './components/topbar';
import { h } from './dom';
import { createRegion } from './regions';
import type { ViewState } from './state';

export interface App {
  update(state: ViewState): void;
}

/**
 * Builds the page shell once, then keeps four regions up to date.
 * Each region rebuilds only when the state it depends on changes.
 */
export function createApp(root: HTMLElement, actions: AppActions): App {
  const topbar = h('header', { className: 'topbar' });
  const notices = h('div', { className: 'notices' });
  const sidebar = h('aside', { className: 'sidebar' });
  const main = h('main', { className: 'main' });
  const content = h('div', { className: 'content' }, sidebar, main);

  root.className = 'app';
  root.replaceChildren(topbar, notices, content);

  const regions = [
    createRegion(
      topbar,
      (state) => buildTopbar(state, actions),
      (state) => [state.repository, state.selectedBaseFullRef, state.isLoading, state.comparison, state.viewMode, state.basePicker],
    ),
    createRegion(notices, buildNotices, (state) => [state.errorMessage, state.comparison]),
    createRegion(
      sidebar,
      (state) => buildSidebar(state, actions),
      (state) => [state.comparison, state.fileFilter, state.collapsedDirectories, state.activeFilePath],
    ),
    createRegion(
      main,
      (state) => buildMain(state, actions),
      (state) => [
        state.comparison,
        state.diffsByPath,
        state.diffsErrorMessage,
        state.collapsedPaths,
        state.viewMode,
        state.comparison === null && state.isLoading,
        state.errorMessage,
        state.repository === null,
      ],
    ),
  ];

  let wasPickerOpen = false;

  return {
    update(state) {
      regions.forEach((region) => region.update(state));
      content.classList.toggle('content-full', state.comparison === null);

      if (state.basePicker.isOpen) {
        if (!wasPickerOpen) {
          root.querySelector<HTMLInputElement>(`[data-focus-id="${BASE_SEARCH_FOCUS_ID}"]`)?.focus();
        }
        root.querySelector('.picker-option.is-highlighted')?.scrollIntoView?.({ block: 'nearest' });
      }

      wasPickerOpen = state.basePicker.isOpen;
    },
  };
}
