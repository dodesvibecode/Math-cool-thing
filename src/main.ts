import './ui/styles.css';
import { renderLesson } from './ui/lesson';
import { renderSolver } from './ui/solver';

function route(): void {
  const root = document.getElementById('app')!;
  const m = location.hash.match(/^#\/lesson\/([\w-]+)$/);
  if (m) void renderLesson(root, m[1]);
  else renderSolver(root);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
