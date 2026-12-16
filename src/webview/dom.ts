export type Child = Node | string | null | false;

/** Drops `null` and `false` so conditional rendering like `isLoading && h(...)` works. */
export function compact(children: readonly Child[]): Array<Node | string> {
  return children.flatMap((child) => (child === null || child === false ? [] : [child]));
}

/**
 * Tiny element factory that keeps render code readable.
 * `properties` are plain DOM properties, e.g. `{ className: 'btn', onclick: handler }`.
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  properties: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  Object.assign(element, properties);
  element.append(...compact(children));

  return element;
}
