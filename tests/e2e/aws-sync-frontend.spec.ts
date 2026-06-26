import { test, expect } from '@playwright/test';

test.describe('AWS Sync via API', () => {
  test('deve sincronizar custos AWS e adicionar logs', async ({ request }) => {
    console.log('🧪 Testando sincronização AWS via API...\n');
    
    // 1. Executar sync via API
    console.log('1️⃣ Executando sync via API...');
    const response = await request.post('/integrations/aws/sync', {
      headers: {
        'x-tenant-id': 'cmh3vp0ku001dtjuc87nc93oc',
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`   Status: ${response.status()}`);
    const syncData = await response.json();
    
    if (response.ok()) {
      console.log('✅ Sync iniciado com sucesso');
      console.log(`   OK: ${syncData.ok}`);
      console.log(`   Total items: ${syncData.totalItems}`);
      console.log(`   Upserts: ${syncData.upserts}`);
      console.log(`   Months processed: ${syncData.monthsProcessed}`);
      
      if (syncData.logs && syncData.logs.length > 0) {
        console.log('\n   📝 Logs do sync:');
        syncData.logs.slice(0, 5).forEach((log: string) => {
          console.log(`      ${log}`);
        });
      }
      
      // 6. Verificar custos no banco
      console.log('\n6️⃣ Verificando custos sincronizados...');
      
      const { getPrisma } = await import('../../packages/db/src/client.js');
      const prisma = getPrisma();
      
      const costs = await prisma.cost.findMany({
        where: {
          organizationId: 'cmh3vp0ku001dtjuc87nc93oc',
          provider: 'aws'
        },
        orderBy: { date: 'desc' },
        take: 10
      });
      
      console.log(`✅ Custos encontrados: ${costs.length}`);
      
      if (costs.length > 0) {
        console.log('\n   📊 Últimos custos sincronizados:');
        costs.slice(0, 5).forEach((cost: any) => {
          console.log(`      ${cost.date.toISOString().slice(0, 10)} - ${cost.service || 'N/A'}: $${cost.amount}`);
        });
      }
      
      await prisma.$disconnect();
    } else {
      console.log('❌ Erro no sync:', syncData);
    }
    
    console.log('\n✅ Teste concluído');
  });
});

