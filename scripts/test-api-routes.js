// Script de test pour vérifier que les API Routes fonctionnent
// Usage: node scripts/test-api-routes.js

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function testEndpoint(method, path, body = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${path}`, options);
    const data = await response.json().catch(() => ({}));

    return {
      path,
      method,
      status: response.status,
      ok: response.ok,
      data: Object.keys(data).length > 0 ? data : null,
    };
  } catch (error) {
    return {
      path,
      method,
      error: error.message,
    };
  }
}

async function runTests() {
  console.log('🧪 Testing API Routes...\n');
  console.log(`Base URL: ${BASE_URL}\n`);

  const tests = [
    // GET endpoints
    { method: 'GET', path: '/api/wallets' },
    { method: 'GET', path: '/api/launches' },
    { method: 'GET', path: '/api/stats' },
    
    // POST endpoints (avec données de test)
    {
      method: 'POST',
      path: '/api/wallets',
      body: {
        address: 'TestAddress123456789012345678901234567890',
        label: 'Test Wallet',
        type: 'dev',
      },
    },
  ];

  const results = [];

  for (const test of tests) {
    const result = await testEndpoint(test.method, test.path, test.body);
    results.push(result);

    const statusIcon = result.ok ? '✅' : result.error ? '❌' : '⚠️';
    console.log(
      `${statusIcon} ${test.method} ${test.path} - Status: ${result.status || 'ERROR'}`
    );
    
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }
  }

  console.log('\n📊 Summary:');
  const success = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => r.error || !r.ok).length;
  console.log(`✅ Success: ${success}`);
  console.log(`❌ Failed: ${failed}`);

  if (failed > 0) {
    console.log('\n⚠️  Some endpoints failed. Make sure:');
    console.log('   1. Dev server is running: npm run dev');
    console.log('   2. .env.local has all Supabase variables');
    console.log('   3. Supabase migrations are executed');
    process.exit(1);
  }
}

runTests().catch(console.error);
