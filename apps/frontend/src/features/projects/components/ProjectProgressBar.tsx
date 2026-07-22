import { cn } from '@/lib/utils';

interface ProjectProgressBarProps {
  value: number;
  className?: string;
  showLabel?: boolean;
}

export function ProjectProgressBar({
  value,
  className,
  showLabel = true,
}: ProjectProgressBarProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${clampedValue}%` }}
        />
      </div>
      {showLabel && (
        <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">
          {clampedValue}%
        </span>
      )}
    </div>
  );
}
