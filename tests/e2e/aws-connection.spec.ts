import { test, expect } from '@playwright/test';

test.describe('AWS Connection', () => {
  test('deve salvar credenciais AWS e retornar conexão ativa', async ({ request }) => {
    console.log('🧪 Testando conexão AWS "Leaf Dev"...\n');
    
    // 1. Verificar se a conexão existe
    const tenantId = 'cmh3vp0ku001dtjuc87nc93oc';
    const prisma = await import('../../packages/db/src/client.js').then(m => m.getPrisma());
    
    let connection = await prisma.connection.findFirst({
      where: {
        organizationId: tenantId,
        provider: 'aws'
      }
    });
    
    console.log('📋 Conexão existente:', connection ? `ID: ${connection.id}, Status: ${connection.status}` : 'não encontrada');
    
    // 2. Testar endpoint de credentials
    const credentialsResponse = await request.post('/integrations/aws/credentials', {
      headers: {
        'x-tenant-id': tenantId,
        'Content-Type': 'application/json'
      },
      data: {
        accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
        secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
        accountId: '123456789012',
        region: 'us-east-1'
      }
    });
    
    expect(credentialsResponse.ok()).toBeTruthy();
    const credentialsData = await credentialsResponse.json();
    console.log('✅ Credenciais salvas:', credentialsData);
    
    // 3. Verificar se foi salvo no banco
    connection = await prisma.connection.findUnique({
      where: { id: credentialsData.connectionId }
    });
    
    expect(connection).toBeTruthy();
    expect(connection!.status).toBe('CONNECTED');
    expect(connection!.config).toBeTruthy();
    
    const config = connection!.config as any;
    expect(config.accessKeyId).toBe('AKIAIOSFODNN7EXAMPLE');
    expect(config.region).toBe('us-east-1');
    
    console.log('✅ Configuração salva corretamente:', {
      status: connection!.status,
      hasCredentials: !!config.accessKeyId
    });
    
    // 4. Testar endpoint de sync (deve falhar com credenciais de exemplo)
    const syncResponse = await request.post('/integrations/aws/sync', {
      headers: {
        'x-tenant-id': tenantId,
        'Content-Type': 'application/json'
      }
    });
    
    expect(syncResponse.ok()).toBeTruthy();
    const syncData = await syncResponse.json();
    console.log('📊 Sync response:', {
      ok: syncData.ok,
      monthsProcessed: syncData.monthsProcessed,
      totalItems: syncData.totalItems
    });
    
    // Deve processar mas não retornar dados (credenciais de exemplo)
    expect(syncData.ok).toBe(true);
    expect(syncData.monthsProcessed).toBe(12);
    expect(syncData.totalItems).toBe(0);
    
    await prisma.$disconnect();
    console.log('\n✅ Teste concluído com sucesso!');
  });
});

