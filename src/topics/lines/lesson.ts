import type { Lesson } from '../../core/topic';

export const lineLessons: Lesson[] = [
  {
    id: 'slope-slider',
    title: 'Slope and intercept',
    explanation:
      'In y = mx + b, m is the slope (how steep the line is, as rise over run) and b is where the line crosses the y-axis. A bigger m makes the line steeper, a negative m makes it go downhill, and changing b slides it up or down. Drag the sliders and watch the line and its equation change together.',
    widget: 'slope-slider',
  },
  {
    id: 'line-forms',
    title: 'Three ways to write a line',
    explanation:
      'The same line can be written three ways. Slope-intercept form, y = mx + b, shows the slope and where the line crosses the y-axis. Point-slope form, y - y1 = m(x - x1), is the quickest to write when you know the slope and one point. General form, Ax + By + C = 0, keeps everything on one side with whole-number coefficients. Type a slope and a point and watch all three forms appear.',
    widget: 'line-forms',
  },
  {
    id: 'parallel-perpendicular',
    title: 'Parallel and perpendicular lines',
    explanation:
      'Parallel lines have the same slope, so they never meet. Perpendicular lines meet at a right angle and their slopes are negative reciprocals: if one has slope 2/3 the other has slope -3/2 (a horizontal line is perpendicular to a vertical one). To find the line through a point P, take the slope from the given line, then use point-slope form at P. Drag the point and the sliders to see both lines follow.',
    widget: 'parallel-perpendicular',
  },
];
