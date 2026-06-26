import { test, expect } from '@playwright/test';

test.describe('Managed Member Direct API Test', () => {
  let managedMemberId: string;

  test('should create managed member directly', async ({ request }) => {
    console.log('🚀 Testing managed member creation directly');

    // Primeiro, vamos verificar se a API está funcionando
    const healthResponse = await request.get('/');
    console.log('Health check status:', healthResponse.status());

    // Tentar criar managed member sem autenticação (modo dev)
    const managedMemberData = {
      name: 'João Silva',
      email: 'joao.silva@test.com',
      role: 'Developer',
      department: 'Engineering'
    };

    console.log('📝 Creating managed member:', managedMemberData);
    
    const createResponse = await request.post('/api/managed-members', {
      data: managedMemberData
    });

    console.log('Create response status:', createResponse.status());
    const responseText = await createResponse.text();
    console.log('Create response body:', responseText);

    if (createResponse.status() === 201) {
      const createdMember = JSON.parse(responseText);
      managedMemberId = createdMember.id;
      console.log('✅ Managed member created successfully:', managedMemberId);
      
      // Verificar se o managed member tem activities
      console.log('📊 Checking activities...');
      const activitiesResponse = await request.get(`/api/managed-members/${managedMemberId}/activities`);
      console.log('Activities response status:', activitiesResponse.status());
      console.log('Activities response body:', await activitiesResponse.text());
      
      // Verificar se aparece na lista
      console.log('📋 Checking members list...');
      const listResponse = await request.get('/api/managed-members');
      console.log('List response status:', listResponse.status());
      const listText = await listResponse.text();
      console.log('List response body:', listText);
      
      if (listResponse.status() === 200) {
        const members = JSON.parse(listText);
        console.log('✅ Members list retrieved:', members.length, 'members');
      }
      
    } else {
      console.log('❌ Failed to create managed member');
      console.log('Response:', responseText);
    }
  });

  test('should test managed member CRUD operations', async ({ request }) => {
    if (!managedMemberId) {
      console.log('⏭️ Skipping CRUD test - no managed member ID');
      return;
    }

    console.log('🔍 Testing CRUD operations for managed member:', managedMemberId);

    // GET - Verificar se consegue buscar o managed member
    const getResponse = await request.get(`/api/managed-members/${managedMemberId}`);
    console.log('GET response status:', getResponse.status());
    console.log('GET response body:', await getResponse.text());

    // PATCH - Tentar atualizar o managed member
    const updateData = {
      name: 'João Silva Updated',
      role: 'Senior Developer'
    };

    const patchResponse = await request.patch(`/api/managed-members/${managedMemberId}`, {
      data: updateData
    });
    console.log('PATCH response status:', patchResponse.status());
    console.log('PATCH response body:', await patchResponse.text());

    // Verificar se a atualização funcionou
    const getUpdatedResponse = await request.get(`/api/managed-members/${managedMemberId}`);
    if (getUpdatedResponse.status() === 200) {
      const updatedMember = await getUpdatedResponse.json();
      console.log('✅ Updated member data:', updatedMember);
    }
  });

  test('should test managed member activities', async ({ request }) => {
    if (!managedMemberId) {
      console.log('⏭️ Skipping activities test - no managed member ID');
      return;
    }

    console.log('📊 Testing activities for managed member:', managedMemberId);

    // Verificar activities
    const activitiesResponse = await request.get(`/api/managed-members/${managedMemberId}/activities`);
    console.log('Activities response status:', activitiesResponse.status());
    console.log('Activities response body:', await activitiesResponse.text());

    // Verificar actions
    const actionsResponse = await request.get(`/api/managed-members/${managedMemberId}/actions`);
    console.log('Actions response status:', actionsResponse.status());
    console.log('Actions response body:', await actionsResponse.text());
  });

  test.afterAll(async ({ request }) => {
    if (managedMemberId) {
      console.log('🧹 Cleaning up managed member:', managedMemberId);
      
      try {
        const deleteResponse = await request.delete(`/api/managed-members/${managedMemberId}`);
        console.log('Delete response status:', deleteResponse.status());
        console.log('Delete response body:', await deleteResponse.text());
        
        if (deleteResponse.status() === 200 || deleteResponse.status() === 204) {
          console.log('✅ Managed member deleted successfully');
        } else {
          console.log('❌ Failed to delete managed member');
        }
      } catch (error) {
        console.log('❌ Error deleting managed member:', error);
      }
    }
  });
});
