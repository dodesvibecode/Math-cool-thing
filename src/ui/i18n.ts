import { exact, patterns } from './fr';

export type Lang = 'en' | 'fr';
let lang: Lang = 'en';

export const getLang = (): Lang => lang;
export function setLang(l: Lang): void {
  lang = l;
  document.documentElement.lang = l;
}

/** Text with real words in it (not just math like 2x + 3 = 11 or sin 30°). */
export const hasWords = (s: string): boolean => /[a-zA-Z]{3,}/.test(s.replace(/\b(sin|cos|tan)\b/g, ''));

/** English strings shown in French mode with no translation; tests require it to stay empty. */
export const missing = new Set<string>();

/** Translates an English string the app shows. English is the source, so in English mode it is returned as is. */
export function t(s: string): string {
  if (lang === 'en') return s;
  const hit = exact[s];
  if (hit !== undefined) return hit;
  for (const [re, out] of patterns) {
    const m = s.match(re);
    const r = m && (typeof out === 'string' ? s.replace(re, out) : out(m));
    if (r) return r;
  }
  if (hasWords(s)) missing.add(s);
  return s;
}
