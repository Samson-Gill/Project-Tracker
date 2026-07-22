'use client';

import type { SafeUser } from '@project-tracker/shared/types';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { formatDate } from '@/utils/formatDate';

interface UserInfoCardProps {
  user: SafeUser;
}

export function UserInfoCard({ user }: UserInfoCardProps) {
  return (
    <Card>
      <CardHeader className="text-center sm:text-left">
        <CardTitle>User Info</CardTitle>
        <CardDescription>Your account details</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 sm:items-start">
        <UserAvatar
          firstName={user.firstName}
          lastName={user.lastName}
          avatar={user.avatar}
          size="lg"
        />
        <div className="w-full space-y-3 text-center sm:text-left">
          <div>
            <p className="text-xl font-semibold">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            <Badge variant="secondary">{user.role}</Badge>
            <Badge variant={user.isActive ? 'outline' : 'destructive'}>
              {user.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4 border-t pt-3">
              <dt className="text-muted-foreground">Member since</dt>
              <dd className="font-medium">{formatDate(user.createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Last updated</dt>
              <dd className="font-medium">{formatDate(user.updatedAt)}</dd>
            </div>
          </dl>
        </div>
      </CardContent>
    </Card>
  );
}
