import { Copy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { SanitizedUser } from '../../../../../packages/shared/src/serializers/user.js';

function copy(text: string) { 
  navigator.clipboard.writeText(text).catch(() => {}); 
}

export default function ProfileOverview({ user, loading }: { user: SanitizedUser | null; loading: boolean }) {
  if (loading) return <div className="animate-pulse h-32 rounded-md bg-muted" />;
  if (!user) return <div className="text-sm text-muted-foreground">Not signed in.</div>;

  return (
    <Card>
      <CardContent className="space-y-3 p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xl font-medium">{user.name}</div>
            <div className="text-sm text-muted-foreground">{user.email}</div>
          </div>
          <Badge variant="secondary">{user.role}</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <Field label="Tenant ID" value={user.tenantId} />
          <Field label="User ID" value={user.id} />
          <Field label="Provider" value={user.provider} />
          <Field label="Member since" value={new Date(user.createdAt).toLocaleDateString()} />
        </div>
      </CardContent>
    </Card>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border p-2">
      <div className="text-muted-foreground">{label}</div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs">{value}</span>
        <button 
          aria-label={`Copy ${label}`} 
          onClick={() => copy(value)} 
          className="p-1 hover:opacity-80"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
