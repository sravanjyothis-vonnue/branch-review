import type { ExtensionToWebviewMessage } from '../types/messages';
import './main.css';
import { render } from './render';
import type { RenderActions } from './render';
import { applyExtensionMessage, createInitialState, withSelectedBase } from './state';
import type { ViewState } from './state';
import { postToExtension } from './vscodeApi';

const appRoot = document.getElementById('app');

if (appRoot === null) {
  throw new Error('The #app element is missing from the webview page.');
}

let state = createInitialState();

const actions: RenderActions = {
  onSelectBase: (baseFullRef) => {
    update(withSelectedBase(state, baseFullRef));
    postToExtension({ type: 'selectBase', baseFullRef });
  },
  onRefresh: () => postToExtension({ type: 'refresh' }),
};

function update(nextState: ViewState): void {
  state = nextState;
  render(appRoot as HTMLElement, state, actions);
}

window.addEventListener('message', (event: MessageEvent<ExtensionToWebviewMessage>) => {
  update(applyExtensionMessage(state, event.data));
});

update(state);
postToExtension({ type: 'ready' });
