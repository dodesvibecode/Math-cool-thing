import type { Lesson } from '../../core/topic';

/** Widgets load on demand so the graphing library only downloads for the lessons that need it. */
export async function mountWidget(kind: Lesson['widget'], el: HTMLElement, lesson?: Lesson): Promise<void> {
  switch (kind) {
    case 'balance':
      return (await import('./balance')).mount(el);
    case 'number-line':
      return (await import('./numberLine')).mount(el);
    case 'expression-tiles':
      return (await import('./expressionTiles')).mount(el);
    case 'slope-slider':
      return (await import('./slopeSlider')).mount(el);
    case 'two-lines':
      return (await import('./twoLines')).mount(el);
    case 'line-forms':
      return (await import('./lineForms')).mount(el);
    case 'parallel-perpendicular':
      return (await import('./parallelPerpendicular')).mount(el);
    case 'area-model':
      return (await import('./areaModel')).mount(el);
    case 'try-it':
      return (await import('./tryIt')).mount(el, lesson);
    case 'triangle':
      return (await import('./triangle')).mount(el);
    case 'factor-practice':
      return (await import('./factorPractice')).mount(el);
  }
}
