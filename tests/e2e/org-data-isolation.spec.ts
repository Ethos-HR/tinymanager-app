import { test, expect } from '@playwright/test';

test.describe('Organization Data Isolation Security Test', () => {
  test('CRITICAL: User from Org A cannot access Org B data', async ({ browser }) => {
    // Create two separate users in different organizations
    const contextA = await browser.newContext();
    const pageA = await contextA.newPage();
    
    const contextB = await browser.newContext();
    const pageB = await contextB.newPage();
    
    try {
      // User A login (luiz@luiz.com)
      await pageA.goto('http://localhost:3001/login.html');
      await pageA.fill('#email', 'luiz@luiz.com');
      await pageA.fill('#password', 'senha123');
      await pageA.click('button[type="submit"]');
      await pageA.waitForURL('**/dashboard/**', { timeout: 10000 });
      
      const cookiesA = await contextA.cookies();
      const sidCookieA = cookiesA.find(c => c.name === 'sid');
      const authCookieA = sidCookieA ? `${sidCookieA.name}=${sidCookieA.value}` : '';
      
      // Get User A info
      const meResponseA = await contextA.request.get('http://localhost:3001/api/me', {
        headers: { 'Cookie': authCookieA }
      });
      const userA = await meResponseA.json();
      console.log('User A:', userA.email, '- Org:', userA.currentOrgId);
      
      // User B login (joao@joao.com) - Create if doesn't exist
      await pageB.goto('http://localhost:3001/login.html');
      
      // Try to login first
      await pageB.fill('#email', 'joao@joao.com');
      await pageB.fill('#password', 'senha123');
      await pageB.click('button[type="submit"]');
      
      // Check if login succeeded or need to create account
      await pageB.waitForTimeout(2000);
      
      if (pageB.url().includes('login.html')) {
        // Need to create account
        await pageB.click('a:has-text("Create account"), a#signupLink');
        await pageB.waitForTimeout(500);
        await pageB.fill('#name', 'João Silva');
        await pageB.fill('#email', 'joao@joao.com');
        await pageB.fill('#password', 'senha123');
        await pageB.fill('#confirm', 'senha123');
        await pageB.click('button[type="submit"]');
        await pageB.waitForTimeout(2000);
      }
      
      const cookiesB = await contextB.cookies();
      const sidCookieB = cookiesB.find(c => c.name === 'sid');
      const authCookieB = sidCookieB ? `${sidCookieB.name}=${sidCookieB.value}` : '';
      
      // Get User B info
      const meResponseB = await contextB.request.get('http://localhost:3001/api/me', {
        headers: { 'Cookie': authCookieB }
      });
      const userB = await meResponseB.json();
      console.log('User B:', userB.email, '- Org:', userB.currentOrgId);
      
      // Verify they are in different organizations
      expect(userA.currentOrgId).not.toBe(userB.currentOrgId);
      console.log('✅ Users are in different organizations');
      
      // === TEST 1: Create data in Org A ===
      console.log('\n=== Creating test data in Org A ===');
      
      // Create a managed member in Org A
      const memberAResponse = await contextA.request.post('http://localhost:3001/api/managed-members', {
        headers: { 'Cookie': authCookieA, 'Content-Type': 'application/json' },
        data: {
          name: 'Secret Member A',
          email: 'secret.a@orgA.com',
          externalId: `secret-a-${Date.now()}`,
          provider: 'local',
          metadata: { secret: 'This is Org A secret data' }
        }
      });
      
      console.log('Member A creation status:', memberAResponse.status());
      let memberA: { id: string; name: string } | undefined;
      if (memberAResponse.status() === 201) {
        memberA = await memberAResponse.json() as { id: string; name: string };
        console.log('Created Member A:', memberA.id, memberA.name);
      }
      
      // Create a team in Org A
      const teamAResponse = await contextA.request.post('http://localhost:3001/teams', {
        headers: { 'Cookie': authCookieA, 'Content-Type': 'application/json' },
        data: {
          name: 'Secret Team A',
          description: 'Confidential team for Org A',
          memberIds: memberA ? [memberA.id] : []
        }
      });
      
      console.log('Team A creation status:', teamAResponse.status());
      let teamA: { id: string; name: string } | undefined;
      if (teamAResponse.status() === 201) {
        teamA = await teamAResponse.json() as { id: string; name: string };
        console.log('Created Team A:', teamA.id, teamA.name);
      }
      
      // Create a 1:1 in Org A
      let oneOnOneA: { id: string } | undefined;
      if (memberA) {
        const oneOnOneAResponse = await contextA.request.post('http://localhost:3001/api/oneonones', {
          headers: { 'Cookie': authCookieA, 'Content-Type': 'application/json' },
          data: {
            memberId: memberA.id,
            date: new Date().toISOString(),
            notes: 'Secret 1:1 meeting for Org A'
          }
        });
        
        console.log('1:1 A creation status:', oneOnOneAResponse.status());
        if (oneOnOneAResponse.status() === 201) {
          oneOnOneA = await oneOnOneAResponse.json() as { id: string };
          console.log('Created 1:1 A:', oneOnOneA.id);
        }
      }
      
      // === TEST 2: Attempt to access Org A data from Org B ===
      console.log('\n=== Attempting to access Org A data from Org B (SHOULD FAIL) ===');
      
      // Try to list managed members from Org B (should NOT see Org A data)
      const membersBResponse = await contextB.request.get('http://localhost:3001/api/managed-members', {
        headers: { 'Cookie': authCookieB }
      });
      
      if (membersBResponse.status() === 200) {
        const membersB = await membersBResponse.json();
        console.log('User B sees', membersB.items.length, 'managed members');
        
        // CRITICAL: User B should NOT see memberA
        const foundMemberA = membersB.items.some((m: any) => m.id === memberA?.id);
        expect(foundMemberA).toBe(false);
        console.log('✅ User B cannot see Member A');
      }
      
      // Try to list teams from Org B
      const teamsBResponse = await contextB.request.get('http://localhost:3001/teams', {
        headers: { 'Cookie': authCookieB }
      });
      
      if (teamsBResponse.status() === 200) {
        const teamsB = await teamsBResponse.json();
        console.log('User B sees', teamsB.items.length, 'teams');
        
        // CRITICAL: User B should NOT see teamA
        const foundTeamA = teamsB.items.some((t: any) => t.id === teamA?.id);
        expect(foundTeamA).toBe(false);
        console.log('✅ User B cannot see Team A');
      }
      
      // Try to list 1:1s from Org B
      const oneOnOnesBResponse = await contextB.request.get('http://localhost:3001/api/oneonones', {
        headers: { 'Cookie': authCookieB }
      });
      
      if (oneOnOnesBResponse.status() === 200) {
        const oneOnesB = await oneOnOnesBResponse.json();
        console.log('User B sees', oneOnesB.items.length, '1:1s');
        
        // CRITICAL: User B should NOT see oneOnOneA
        const foundOneOnOneA = oneOnesB.items.some((o: any) => o.id === oneOnOneA?.id);
        expect(foundOneOnOneA).toBe(false);
        console.log('✅ User B cannot see 1:1 A');
      }
      
      // === TEST 3: Attempt direct access by ID (should fail) ===
      console.log('\n=== Attempting direct access by ID from Org B (SHOULD FAIL) ===');
      
      if (memberA) {
        const directAccessResponse = await contextB.request.get(`http://localhost:3001/api/managed-members/${memberA.id}`, {
          headers: { 'Cookie': authCookieB }
        });
        
        console.log('Direct access to Member A status:', directAccessResponse.status());
        expect(directAccessResponse.status()).not.toBe(200);
        console.log('✅ Direct access to Member A blocked');
      }
      
      if (teamA) {
        const directAccessTeamResponse = await contextB.request.get(`http://localhost:3001/teams/${teamA.id}`, {
          headers: { 'Cookie': authCookieB }
        });
        
        console.log('Direct access to Team A status:', directAccessTeamResponse.status());
        // Should be 404 or 403, not 200
        if (directAccessTeamResponse.status() === 200) {
          const data = await directAccessTeamResponse.json();
          expect(data.id).not.toBe(teamA.id);
          console.log('⚠️  WARNING: Got 200 but should verify it\'s not Team A');
        } else {
          console.log('✅ Direct access to Team A blocked');
        }
      }
      
      // === TEST 4: Attempt to modify Org A data from Org B ===
      console.log('\n=== Attempting to modify Org A data from Org B (SHOULD FAIL) ===');
      
      if (teamA) {
        const modifyResponse = await contextB.request.patch(`http://localhost:3001/teams/${teamA.id}`, {
          headers: { 'Cookie': authCookieB, 'Content-Type': 'application/json' },
          data: { memberIds: [] }
        });
        
        console.log('Modify Team A status:', modifyResponse.status());
        expect(modifyResponse.status()).not.toBe(200);
        console.log('✅ Cannot modify Team A from Org B');
      }
      
      if (memberA) {
        const deleteResponse = await contextB.request.delete(`http://localhost:3001/api/managed-members/${memberA.id}`, {
          headers: { 'Cookie': authCookieB }
        });
        
        console.log('Delete Member A status:', deleteResponse.status());
        expect(deleteResponse.status()).not.toBe(204);
        expect(deleteResponse.status()).not.toBe(200);
        console.log('✅ Cannot delete Member A from Org B');
      }
      
      console.log('\n🎉 ALL ISOLATION TESTS PASSED! Multi-tenant security is working correctly.');
      
    } finally {
      await contextA.close();
      await contextB.close();
    }
  });
});




