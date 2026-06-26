import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { api } from '@/lib/api/client';

export default function ProfileSecurity() {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function changePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true); 
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const currentPassword = String(fd.get('currentPassword') || '');
    const newPassword = String(fd.get('newPassword') || '');
    try {
      await api('/api/me/password', { 
        method: 'POST', 
        body: JSON.stringify({ currentPassword, newPassword }) 
      });
      setOpen(false);
    } catch (e: any) { 
      setErr(e.message); 
    } finally { 
      setSubmitting(false); 
    }
  }

  async function revokeOthers() {
    await fetch('/api/me/sessions/revoke-others', { method: 'POST' });
  }

  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader><CardTitle>Two-Factor Authentication</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Stub UI for 2FA (coming soon). Keep credentials safe.
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Change Password</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={changePassword} className="grid gap-2 max-w-md">
            <label className="text-sm">Current password</label>
            <Input type="password" name="currentPassword" required />
            <label className="text-sm">New password</label>
            <Input type="password" name="newPassword" required />
            {err && <p className="text-xs text-destructive">{err}</p>}
            <div className="flex gap-2">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Updating…' : 'Update password'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Sessions</CardTitle></CardHeader>
        <CardContent className="flex items-center gap-2">
          <Button variant="outline" onClick={revokeOthers}>
            Sign out of other sessions
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
