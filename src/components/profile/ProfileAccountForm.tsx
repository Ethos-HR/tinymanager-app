import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { SanitizedUser } from '../../../../../packages/shared/src/serializers/user.js';
import { api } from '@/lib/api/client';
import { useState } from 'react';

const Schema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
});

export default function ProfileAccountForm({ user, onUpdated }: { user: SanitizedUser; onUpdated: (u: SanitizedUser) => void }) {
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<z.infer<typeof Schema>>({
    resolver: zodResolver(Schema),
    defaultValues: { name: user.name, email: user.email },
  });

  async function onSubmit(values: z.infer<typeof Schema>) {
    setSubmitting(true);
    try {
      const updated = await api<SanitizedUser>('/api/me', { 
        method: 'PATCH', 
        body: JSON.stringify(values) 
      });
      onUpdated(updated);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle>Account</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <div className="space-y-1">
            <label className="text-sm">Name</label>
            <Input {...form.register('name')} />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-sm">Email</label>
            <Input {...form.register('email')} />
            {form.formState.errors.email && (
              <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
            )}
          </div>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save changes'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
