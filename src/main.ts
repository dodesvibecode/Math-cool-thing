import './ui/styles.css';
import { renderLesson } from './ui/lesson';
import { parseRoute } from './ui/route';
import { renderSolver } from './ui/solver';

let first = true;
function route(): void {
  const root = document.getElementById('app')!;
  const r = parseRoute(location.hash);
  if (r.name === 'lesson') void renderLesson(root, r.id);
  else renderSolver(root, r.grade);
  window.scrollTo(0, 0);
  // After the first page, move focus to the new page's heading so keyboard and screen-reader users know it changed.
  if (!first) document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  first = false;
}

window.addEventListener('hashchange', route);
route();
