import { h } from '../dom';

export type BannerKind = 'error' | 'warning';

export function renderBanner(kind: BannerKind, text: string): HTMLElement {
  return h('div', { className: `banner banner-${kind}` }, text);
}
