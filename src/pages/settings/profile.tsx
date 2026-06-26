import { useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProfileOverview from '@/components/profile/ProfileOverview';
import ProfileAccountForm from '@/components/profile/ProfileAccountForm';
import ProfileSecurity from '@/components/profile/ProfileSecurity';
import ProfilePreferences from '@/components/profile/ProfilePreferences';
import type { SanitizedUser } from '../../../../../packages/shared/src/serializers/user.js';
import { api } from '@/lib/api/client';

export default function ProfilePage() {
  const [user, setUser] = useState<SanitizedUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<SanitizedUser>('/api/me')
      .then(setUser)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-semibold mb-4">Profile</h1>
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <ProfileOverview user={user} loading={loading} />
        </TabsContent>

        <TabsContent value="account">
          {user && <ProfileAccountForm user={user} onUpdated={setUser} />}
        </TabsContent>

        <TabsContent value="security">
          <ProfileSecurity />
        </TabsContent>

        <TabsContent value="preferences">
          <ProfilePreferences />
        </TabsContent>
      </Tabs>
    </div>
  );
}
