'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { SafeUser } from '@project-tracker/shared/types';
import {
  updateProfileFormSchema,
  type UpdateProfileFormInput,
} from '@project-tracker/shared/validators';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { LoadingButton, UserAvatar } from '@/components/shared';
import { useUpdateProfile } from '../hooks';

interface EditProfileFormProps {
  user: SafeUser;
}

export function EditProfileForm({ user }: EditProfileFormProps) {
  const updateProfile = useUpdateProfile();

  const form = useForm<UpdateProfileFormInput>({
    resolver: zodResolver(updateProfileFormSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar ?? '',
    },
  });

  useEffect(() => {
    form.reset({
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar ?? '',
    });
  }, [user, form]);

  const avatarValue = form.watch('avatar');
  const previewAvatar = avatarValue?.trim() ? avatarValue.trim() : null;

  const onSubmit = async (values: UpdateProfileFormInput) => {
    try {
      await updateProfile.mutateAsync({
        id: user.id,
        input: {
          firstName: values.firstName,
          lastName: values.lastName,
          avatar: values.avatar?.trim() ? values.avatar.trim() : null,
        },
      });
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Profile</CardTitle>
        <CardDescription>Update your name and avatar.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex flex-col items-center gap-3 rounded-lg border bg-muted/30 p-4 sm:flex-row sm:items-center">
              <UserAvatar
                firstName={form.watch('firstName') || user.firstName}
                lastName={form.watch('lastName') || user.lastName}
                avatar={previewAvatar}
                size="md"
              />
              <p className="text-center text-sm text-muted-foreground sm:text-left">
                Avatar preview updates as you type a valid image URL below.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First name</FormLabel>
                    <FormControl>
                      <Input autoComplete="given-name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last name</FormLabel>
                    <FormControl>
                      <Input autoComplete="family-name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="avatar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Avatar URL</FormLabel>
                  <FormControl>
                    <Input
                      type="url"
                      placeholder="https://example.com/avatar.jpg"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Paste a public image URL. Leave blank to use initials.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input value={user.email} disabled readOnly />
                </FormControl>
                <FormDescription>Email can only be changed by an administrator.</FormDescription>
              </FormItem>
            </div>

            <LoadingButton
              type="submit"
              loading={updateProfile.isPending}
              loadingText="Saving..."
            >
              Save Changes
            </LoadingButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
