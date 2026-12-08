import { t } from './i18n';

type Child = Node | string | null | undefined | false;

/** Builds an element. Strings become text nodes, so user input can never be read as markup.
 * String children and aria-labels are translated to the current language; use `raw` for math the user can type. */
export function h(tag: string, attrs: Record<string, string> = {}, ...children: Child[]): HTMLElement {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, k === 'aria-label' ? t(v) : v);
  for (const c of children) if (c) el.append(typeof c === 'string' ? t(c) : c);
  return el;
}

/** Shows <= and >= as ≤ and ≥. */
export const pretty = (s: string): string => s.replace(/<=/g, '≤').replace(/>=/g, '≥');

/** Text shown exactly as written, never translated: example problems the user can type. */
export const raw = (s: string): Text => document.createTextNode(s);
