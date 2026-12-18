import type { ExtensionToWebviewMessage } from '../types/messages';
import type { AppActions } from './actions';
import { createApp } from './app';
import './diff.css';
import './main.css';
import './picker.css';
import './sidebar.css';
import { applyExtensionMessage, createInitialState } from './state';
import type { ViewState } from './state';
import {
  chooseBase,
  closeBasePicker,
  moveBasePickerHighlight,
  openBasePicker,
  selectFile,
  toggleDirectory,
  toggleFileCollapsed,
  withBasePickerQuery,
  withFileFilter,
  withViewMode
} from './stateAction';
import { getVisibleBaseOptions } from './utils/branches';
import { fileAnchorId } from './utils/files';
import { postToExtension } from './vscodeApi';

const appRoot = document.getElementById('app');

if (appRoot === null) {
  throw new Error('The #app element is missing from the webview page.');
}

let state = createInitialState();

const actions: AppActions = {
  onSelectBase: (baseFullRef) => {
    update(chooseBase(state, baseFullRef));
    postToExtension({ type: 'selectBase', baseFullRef });
  },
  onRefresh: () => postToExtension({ type: 'refresh' }),
  onToggleFile: (path) => update(toggleFileCollapsed(state, path)),
  onChangeViewMode: (viewMode) => update(withViewMode(state, viewMode)),
  onChangeFileFilter: (query) => update(withFileFilter(state, query)),
  onToggleDirectory: (directoryPath) => update(toggleDirectory(state, directoryPath)),
  onSelectFile: (path, index) => {
    update(selectFile(state, path));
    document.getElementById(fileAnchorId(index))?.scrollIntoView({ block: 'start' });
  },
  onOpenBasePicker: () => update(openBasePicker(state)),
  onCloseBasePicker: () => update(closeBasePicker(state)),
  onChangeBasePickerQuery: (query) => update(withBasePickerQuery(state, query)),
  onMoveBasePickerHighlight: (delta) => update(moveBasePickerHighlight(state, delta)),
  onChooseHighlightedBase: () => {
    const highlightedBranch = getVisibleBaseOptions(state.repository, state.basePicker.query)[state.basePicker.highlightedIndex];

    if (highlightedBranch !== undefined) {
      actions.onSelectBase(highlightedBranch.fullRef);
    }
  },
};

const app = createApp(appRoot, actions);

function update(nextState: ViewState): void {
  state = nextState;
  app.update(state);
}

window.addEventListener('message', (event: MessageEvent<ExtensionToWebviewMessage>) => {
  update(applyExtensionMessage(state, event.data));
});

// Close the base picker when the user clicks anywhere outside of it.
document.addEventListener('click', (event) => {
  const clickedInsidePicker = event.composedPath().some((target) => target instanceof Element && target.classList.contains('picker'));

  if (state.basePicker.isOpen && !clickedInsidePicker) {
    update(closeBasePicker(state));
  }
});

update(state);
postToExtension({ type: 'ready' });
