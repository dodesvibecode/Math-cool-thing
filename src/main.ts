import './ui/styles.css';
import { renderLesson } from './ui/lesson';
import { parseRoute } from './ui/route';
import { renderSolver } from './ui/solver';
import { getLang, setLang } from './ui/i18n';

let first = true;
function render(): void {
  const root = document.getElementById('app')!;
  const r = parseRoute(location.hash);
  if (r.name === 'lesson') void renderLesson(root, r.id);
  else renderSolver(root, r.grade);
}
function route(): void {
  render();
  window.scrollTo(0, 0);
  // After the first page, move focus to the new page's heading so keyboard and screen-reader users know it changed.
  if (!first) document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  first = false;
}

// English always loads first; the button switches the language for this visit only.
const toggle = document.getElementById('lang-toggle') as HTMLButtonElement;
toggle.addEventListener('click', () => {
  setLang(getLang() === 'en' ? 'fr' : 'en');
  toggle.textContent = getLang() === 'en' ? 'Français' : 'English';
  toggle.lang = getLang() === 'en' ? 'fr' : 'en';
  render();
  toggle.focus();
});

window.addEventListener('hashchange', route);
route();
