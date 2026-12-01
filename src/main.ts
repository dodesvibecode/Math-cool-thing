import './ui/styles.css';
import { renderLesson } from './ui/lesson';
import { parseRoute } from './ui/route';
import { renderSolver } from './ui/solver';

function route(): void {
  const root = document.getElementById('app')!;
  const r = parseRoute(location.hash);
  if (r.name === 'lesson') void renderLesson(root, r.id);
  else renderSolver(root, r.grade);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
