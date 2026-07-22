import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-label font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-primary bg-transparent text-primary',
        secondary: 'border-muted-foreground/40 bg-transparent text-muted-foreground',
        destructive: 'border-destructive bg-transparent text-destructive',
        outline: 'border-border bg-transparent text-foreground',
        success: 'border-success bg-transparent text-success',
        warning: 'border-warning bg-transparent text-warning',
        danger: 'border-destructive bg-transparent text-destructive',
        consumed: 'border-muted-foreground/30 bg-transparent text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
