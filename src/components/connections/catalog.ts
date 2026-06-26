import type { ProviderId } from '../../../../../packages/shared/src/types/connections.js';

export const PROVIDER_CATALOG: Array<{
  id: ProviderId;
  name: string;
  category: 'Chat'|'Dev'|'Cloud'|'Observability'|'Database';
  hint?: string;
  defaultScopes?: string[];
}> = [
  { id: 'discord', name: 'Discord', category: 'Chat', hint: 'Bot token + guild scopes', defaultScopes: ['identify','guilds'] },
  { id: 'slack', name: 'Slack', category: 'Chat', hint: 'App token + user scopes', defaultScopes: ['channels:read'] },
  { id: 'github', name: 'GitHub', category: 'Dev', hint: 'PAT / App', defaultScopes: ['repo','read:org'] },
  { id: 'trello', name: 'Trello', category: 'Dev', hint: 'API key + token', defaultScopes: ['read'] },
  { id: 'aws', name: 'AWS', category: 'Cloud', hint: 'Access key / Role ARN', defaultScopes: [] },
  { id: 'azure', name: 'Azure', category: 'Cloud', hint: 'ClientId/Tenant/Secret', defaultScopes: [] },
  { id: 'datadog', name: 'Datadog', category: 'Observability', hint: 'API & App keys', defaultScopes: ['metrics:read'] },
  { id: 'mongodb', name: 'MongoDB Atlas', category: 'Database', hint: 'Public/Private keys', defaultScopes: ['GROUP_READ'] },
  { id: 'google', name: 'Google Workspace', category: 'Chat', hint: 'OAuth2 + Calendar/Directory', defaultScopes: ['https://www.googleapis.com/auth/calendar.readonly', 'https://www.googleapis.com/auth/admin.directory.user.readonly'] },
];
