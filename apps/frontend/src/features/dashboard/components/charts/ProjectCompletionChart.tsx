'use client';

import type { DashboardChartItem } from '@project-tracker/shared/types';
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { ChartCard } from './ChartCard';

interface ProjectCompletionChartProps {
  data?: DashboardChartItem[];
  isLoading?: boolean;
}

export function ProjectCompletionChart({ data = [], isLoading }: ProjectCompletionChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <ChartCard
      title="Project Completion"
      description="Projects by current status"
      isLoading={isLoading}
      isEmpty={!isLoading && total === 0}
      emptyMessage="No projects to display"
    >
      <ResponsiveContainer width="100%" height={224}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="label"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={80}
            paddingAngle={2}
          >
            {data.map((entry) => (
              <Cell key={entry.key} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [value, 'Projects']}
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid hsl(var(--border))',
              backgroundColor: 'hsl(var(--card))',
              color: 'hsl(var(--card-foreground))',
            }}
          />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
