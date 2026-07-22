import Image from 'next/image';
import { cn } from '@/lib/utils';
import { getUserInitials } from '@/utils/getUserInitials';

const sizeClasses = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-16 w-16 text-lg',
  lg: 'h-24 w-24 text-2xl',
} as const;

interface UserAvatarProps {
  firstName: string;
  lastName: string;
  avatar?: string | null;
  size?: keyof typeof sizeClasses;
  className?: string;
}

export function UserAvatar({
  firstName,
  lastName,
  avatar,
  size = 'sm',
  className,
}: UserAvatarProps) {
  const initials = getUserInitials(firstName, lastName);

  if (avatar) {
    return (
      <Image
        src={avatar}
        alt={`${firstName} ${lastName}`}
        width={size === 'lg' ? 96 : size === 'md' ? 64 : 32}
        height={size === 'lg' ? 96 : size === 'md' ? 64 : 32}
        className={cn('rounded-full object-cover', sizeClasses[size], className)}
        unoptimized
      />
    );
  }

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-primary font-medium text-primary-foreground',
        sizeClasses[size],
        className,
      )}
      aria-hidden
    >
      {initials}
    </div>
  );
}
