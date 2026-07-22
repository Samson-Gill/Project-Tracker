import { calculateProjectProgress } from './projectMapper';

describe('projectMapper', () => {
  it('returns 0 progress when there are no tasks', () => {
    expect(calculateProjectProgress([])).toBe(0);
  });

  it('returns 0 progress when no tasks are done', () => {
    expect(
      calculateProjectProgress([
        { status: 'TODO' },
        { status: 'IN_PROGRESS' },
        { status: 'REVIEW' },
      ]),
    ).toBe(0);
  });

  it('calculates progress from completed tasks', () => {
    expect(
      calculateProjectProgress([
        { status: 'DONE' },
        { status: 'DONE' },
        { status: 'TODO' },
        { status: 'IN_PROGRESS' },
      ]),
    ).toBe(50);
  });

  it('returns 100 progress when all tasks are done', () => {
    expect(
      calculateProjectProgress([{ status: 'DONE' }, { status: 'DONE' }]),
    ).toBe(100);
  });

  it('rounds progress to the nearest whole number', () => {
    expect(
      calculateProjectProgress([
        { status: 'DONE' },
        { status: 'TODO' },
        { status: 'TODO' },
      ]),
    ).toBe(33);
  });
});
