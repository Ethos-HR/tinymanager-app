import { test, expect } from '@playwright/test';

test('should test APIs directly', async ({ page }) => {
  // Login first
  await page.goto('/login.html');
  await page.fill('#email', 'test@test.com');
  await page.fill('#password', 'password123');
  await page.click('#btn-login-local');
  await page.waitForURL('**/dashboard/**');

  // Test managed members API
  console.log('Testing managed members API...');
  const membersResponse = await page.request.get('/api/managed-members');
  console.log('Managed members response:', membersResponse.status());
  if (membersResponse.ok()) {
    const members = await membersResponse.json();
    console.log('Managed members:', members);
  }

  // Test teams API
  console.log('Testing teams API...');
  const teamsResponse = await page.request.get('/teams');
  console.log('Teams response:', teamsResponse.status());
  if (teamsResponse.ok()) {
    const teams = await teamsResponse.json();
    console.log('Teams:', teams);
  }

  // Test 1:1s API
  console.log('Testing 1:1s API...');
  const oneOnOnesResponse = await page.request.get('/api/oneonones');
  console.log('1:1s response:', oneOnOnesResponse.status());
  if (oneOnOnesResponse.ok()) {
    const oneOnOnes = await oneOnOnesResponse.json();
    console.log('1:1s:', oneOnOnes);
  }

  // Test creating a team via API
  console.log('Testing team creation via API...');
  const createTeamResponse = await page.request.post('/teams', {
    data: {
      name: 'Test Team API',
      memberIds: []
    }
  });
  console.log('Create team response:', createTeamResponse.status());
  if (createTeamResponse.ok()) {
    const team = await createTeamResponse.json();
    console.log('Created team:', team);
  } else {
    const error = await createTeamResponse.text();
    console.log('Create team error:', error);
  }
});

