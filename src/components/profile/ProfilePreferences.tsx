import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { api } from '@/lib/api/client';

type Prefs = { theme?: 'system'|'light'|'dark'; locale?: 'pt'|'en'; timezone?: string };

export default function ProfilePreferences() {
  const [prefs, setPrefs] = useState<Prefs>({ theme: 'system', locale: 'pt' });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try { 
      await api('/api/me/preferences', { 
        method: 'PATCH', 
        body: JSON.stringify(prefs) 
      }); 
    } finally { 
      setSaving(false); 
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle>Preferences</CardTitle></CardHeader>
      <CardContent className="grid gap-4 max-w-xl">
        <div className="grid gap-1">
          <label className="text-sm">Theme</label>
          <select 
            className="border rounded p-2" 
            value={prefs.theme} 
            onChange={e => setPrefs({ ...prefs, theme: e.target.value as any })}
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <div className="grid gap-1">
          <label className="text-sm">Language</label>
          <select 
            className="border rounded p-2" 
            value={prefs.locale} 
            onChange={e => setPrefs({ ...prefs, locale: e.target.value as any })}
          >
            <option value="pt">Português</option>
            <option value="en">English</option>
          </select>
        </div>
        <div className="grid gap-1">
          <label className="text-sm">Timezone</label>
          <input 
            className="border rounded p-2" 
            placeholder="America/Sao_Paulo" 
            onChange={e => setPrefs({ ...prefs, timezone: e.target.value })} 
          />
        </div>
        <Button onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save preferences'}
        </Button>
      </CardContent>
    </Card>
  );
}
