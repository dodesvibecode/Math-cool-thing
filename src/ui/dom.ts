type Child = Node | string | null | undefined | false;

/** Builds an element. Strings become text nodes, so user input can never be read as markup. */
export function h(tag: string, attrs: Record<string, string> = {}, ...children: Child[]): HTMLElement {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  for (const c of children) if (c) el.append(c);
  return el;
}

/** Shows <= and >= as ≤ and ≥. */
export const pretty = (s: string): string => s.replace(/<=/g, '≤').replace(/>=/g, '≥');
