'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { SafeUser } from '@project-tracker/shared/types';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { cn } from '@/lib/utils';

interface ProfileModalProps {
  profile?: SafeUser;
}

export function ProfileModal({ profile }: ProfileModalProps) {
  const [open, setOpen] = useState(false);
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-1 rounded-full transition-opacity hover:opacity-80"
          aria-label="Open profile"
        >
          {profile ? (
            <UserAvatar
              firstName={profile.firstName}
              lastName={profile.lastName}
              avatar={profile.avatar}
              size="sm"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
              PT
            </div>
          )}
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </button>
      </DialogTrigger>

      <DialogContent
        className={cn(
          'gap-0 overflow-hidden border-0 p-0 shadow-xl sm:max-w-[320px]',
          'max-sm:left-[50%] max-sm:top-[50%] max-sm:translate-x-[-50%] max-sm:translate-y-[-50%]',
          'sm:left-auto sm:right-6 sm:top-16 sm:translate-x-0 sm:translate-y-0',
        )}
      >
        <DialogTitle className="sr-only">Profile</DialogTitle>

        {profile ? (
          <>
            <div className="bg-muted px-6 pb-6 pt-10 text-center">
              <UserAvatar
                firstName={profile.firstName}
                lastName={profile.lastName}
                avatar={profile.avatar}
                size="md"
                className="mx-auto"
              />
              <p className="mt-4 text-lg font-semibold text-foreground">
                {profile.firstName} {profile.lastName}
              </p>
            </div>

            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-4 px-6 py-6">
              <dt className="text-sm text-muted-foreground">Email:</dt>
              <dd className="break-all text-sm font-semibold text-foreground">
                {profile.email}
              </dd>
            </dl>

            <div className="px-6 pb-6">
              <LoadingButton
                className="w-full"
                onClick={handleLogout}
                loading={logoutMutation.isPending}
                loadingText="Logging out..."
              >
                Log out
              </LoadingButton>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center px-6 py-12 text-sm text-muted-foreground">
            Loading profile...
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
