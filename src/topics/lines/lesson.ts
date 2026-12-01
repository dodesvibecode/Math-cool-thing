import type { Lesson } from '../../core/topic';

export const lineLessons: Lesson[] = [
  {
    id: 'slope-slider',
    title: 'Slope and intercept',
    explanation:
      'In y = mx + b, m is the slope (how steep the line is, as rise over run) and b is where the line crosses the y-axis. A bigger m makes the line steeper, a negative m makes it go downhill, and changing b slides it up or down. Drag the sliders and watch the line and its equation change together.',
    widget: 'slope-slider',
  },
];
