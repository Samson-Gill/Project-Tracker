import { toDashboardCharts } from './dashboardChartMapper';

describe('toDashboardCharts', () => {
  it('maps aggregation data into chart items with labels and colors', () => {
    const result = toDashboardCharts({
      projectStatusCounts: [
        { status: 'ACTIVE', count: 2 },
        { status: 'COMPLETED', count: 1 },
      ],
      taskStatusCounts: [
        { status: 'TODO', count: 3 },
        { status: 'DONE', count: 5 },
      ],
      taskPriorityCounts: [
        { priority: 'HIGH', count: 2 },
        { priority: 'LOW', count: 0 },
      ],
      monthlyCompletedTasks: [
        { month: 'Jan 2026', count: 4 },
        { month: 'Feb 2026', count: 0 },
      ],
    });

    expect(result.projectCompletion).toEqual([
      { key: 'ACTIVE', label: 'Active', value: 2, color: '#3b82f6' },
      { key: 'COMPLETED', label: 'Completed', value: 1, color: '#22c55e' },
    ]);
    expect(result.taskStatus).toHaveLength(2);
    expect(result.priority).toEqual([
      { key: 'HIGH', label: 'High', value: 2, color: '#ef4444' },
    ]);
    expect(result.monthlyCompletedTasks).toHaveLength(2);
  });
});
