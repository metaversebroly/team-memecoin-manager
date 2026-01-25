// Script de test pour vérifier la réponse complète de l'API Moralis
// Usage: node scripts/test-moralis-api.js [tokenAddress] [walletAddress]
//
// Exemples:
//   node scripts/test-moralis-api.js
//   node scripts/test-moralis-api.js So11111111111111111111111111111111111111112
//   node scripts/test-moralis-api.js <tokenAddress> <walletAddress>

require('dotenv').config({ path: '.env.local' });

const MORALIS_API_KEY = process.env.NEXT_PUBLIC_MORALIS_API_KEY;
const MORALIS_BASE_URL = 'https://solana-gateway.moralis.io';

// Token de test (exemple: un token Solana populaire)
// Remplacez par un token que vous avez tradé pour tester avec vos wallets
const TEST_TOKEN_ADDRESS = process.argv[2] || 'So11111111111111111111111111111111111111112'; // WSOL par défaut
const TEST_WALLET_ADDRESS = process.argv[3] || null; // Optionnel: votre wallet pour tester le filtrage

async function testMoralisTokenSwaps(tokenAddress) {
  if (!MORALIS_API_KEY) {
    console.error('❌ ERREUR: NEXT_PUBLIC_MORALIS_API_KEY manquant dans .env.local');
    console.log('\n📝 Pour obtenir une clé API Moralis:');
    console.log('   1. Allez sur https://admin.moralis.io/');
    console.log('   2. Créez un compte gratuit');
    console.log('   3. Copiez votre API key');
    console.log('   4. Ajoutez-la dans .env.local: NEXT_PUBLIC_MORALIS_API_KEY=your_key');
    process.exit(1);
  }

  console.log('🧪 Test de l\'API Moralis - Token Swaps\n');
  console.log(`Token Address: ${tokenAddress}`);
  if (TEST_WALLET_ADDRESS) {
    console.log(`Wallet Address: ${TEST_WALLET_ADDRESS}`);
  }
  console.log('');

  try {
    const url = `${MORALIS_BASE_URL}/token/mainnet/${tokenAddress}/swaps?limit=10`;
    console.log(`📡 URL: ${url}\n`);

    const response = await fetch(url, {
      headers: {
        'X-API-Key': MORALIS_API_KEY,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Erreur HTTP ${response.status}: ${errorText}`);
      if (response.status === 401) {
        console.log('\n⚠️  Vérifiez que votre API key est correcte');
      }
      process.exit(1);
    }

    const data = await response.json();
    
    console.log('✅ Réponse reçue!\n');
    console.log('📊 Structure de la réponse:');
    console.log(JSON.stringify(data, null, 2));
    
    console.log('\n🔍 Analyse détaillée:');
    console.log('─'.repeat(60));
    
    if (data.result && data.result.length > 0) {
      const firstSwap = data.result[0];
      console.log('\n📝 Premier swap (exemple):');
      console.log(JSON.stringify(firstSwap, null, 2));
      
      console.log('\n✅ Champs présents dans la réponse:');
      const fields = Object.keys(firstSwap);
      fields.forEach(field => {
        const value = firstSwap[field];
        const type = typeof value;
        const displayValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
        const truncatedValue = displayValue.length > 100 ? displayValue.substring(0, 100) + '...' : displayValue;
        console.log(`   - ${field}: ${type} = ${truncatedValue}`);
      });
      
      console.log('\n🔎 Vérification des champs nécessaires:');
      const requiredFields = {
        'transactionHash': '✅ Nécessaire pour identifier la transaction',
        'transactionType': '✅ Nécessaire (buy/sell)',
        'solAmount': '❓ Montant SOL échangé',
        'tokenAmount': '❓ Montant de tokens échangé',
        'timestamp': '❓ Date/heure de la transaction',
        'walletAddress': '❓ Wallet qui a fait le swap',
        'fromAddress': '❓ Wallet source (alternative)',
        'toAddress': '❓ Wallet destination (alternative)',
        'account': '❓ Compte wallet (alternative)',
        'amountIn': '❓ Montant entrant (alternative)',
        'amountOut': '❓ Montant sortant (alternative)',
        'baseQuotePrice': '❓ Prix du token',
      };
      
      let allPresent = true;
      const criticalFields = ['solAmount', 'tokenAmount', 'timestamp'];
      for (const [field, description] of Object.entries(requiredFields)) {
        const exists = field in firstSwap;
        const icon = exists ? '✅' : '❌';
        const status = exists ? 'PRÉSENT' : 'MANQUANT';
        console.log(`   ${icon} ${field}: ${status} - ${description}`);
        if (!exists && criticalFields.includes(field)) {
          allPresent = false;
        }
      }
      
      if (TEST_WALLET_ADDRESS) {
        console.log('\n🔍 Filtrage par wallet:');
        const walletSwaps = data.result.filter(swap => {
          // Vérifier différentes possibilités de champs wallet
          return swap.walletAddress === TEST_WALLET_ADDRESS ||
                 swap.fromAddress === TEST_WALLET_ADDRESS ||
                 swap.toAddress === TEST_WALLET_ADDRESS ||
                 swap.account === TEST_WALLET_ADDRESS ||
                 (swap.from && swap.from.address === TEST_WALLET_ADDRESS) ||
                 (swap.to && swap.to.address === TEST_WALLET_ADDRESS);
        });
        console.log(`   Swaps trouvés pour ${TEST_WALLET_ADDRESS}: ${walletSwaps.length}`);
        if (walletSwaps.length > 0) {
          console.log('   ✅ Filtrage possible côté client');
          console.log('\n   Exemple de swap filtré:');
          console.log(JSON.stringify(walletSwaps[0], null, 2));
        } else {
          console.log('   ⚠️  Aucun swap trouvé pour cette wallet');
          console.log('   💡 Soit la wallet n\'a pas tradé ce token, soit le champ wallet n\'est pas dans la réponse');
          console.log('\n   Tous les swaps retournés (pour debug):');
          data.result.slice(0, 3).forEach((swap, idx) => {
            console.log(`\n   Swap ${idx + 1}:`);
            console.log(JSON.stringify(swap, null, 2));
          });
        }
      }
      
      console.log('\n📈 Statistiques:');
      console.log(`   Total swaps retournés: ${data.result.length}`);
      const buys = data.result.filter(s => s.transactionType === 'buy' || s.type === 'buy').length;
      const sells = data.result.filter(s => s.transactionType === 'sell' || s.type === 'sell').length;
      console.log(`   Buys: ${buys}`);
      console.log(`   Sells: ${sells}`);
      
      if (data.cursor) {
        console.log(`   Cursor (pagination): ${data.cursor}`);
        console.log('   ✅ Pagination disponible');
      }
      
      if (data.page) {
        console.log(`   Page: ${data.page}`);
        console.log(`   Page Size: ${data.pageSize || 'N/A'}`);
      }
      
      console.log('\n💡 Recommandation:');
      if (allPresent) {
        console.log('   ✅ Migration complète possible - Toutes les données nécessaires sont présentes');
        console.log('   ✅ On peut remplacer Helius par Moralis complètement');
      } else {
        console.log('   ⚠️  Approche hybride recommandée:');
        console.log('      1. Utiliser Moralis pour récupérer les swaps du token (rapide)');
        console.log('      2. Utiliser transactionHash pour récupérer les détails via Helius si nécessaire');
        console.log('      3. Filtrer côté client pour vos wallets');
        console.log('\n   💡 Alternative: Vérifier si d\'autres champs contiennent les données nécessaires');
      }
      
    } else {
      console.log('⚠️  Aucun swap trouvé pour ce token');
      console.log('   Cela peut signifier:');
      console.log('   - Le token n\'a pas de swaps récents');
      console.log('   - Les données ne sont disponibles que depuis septembre 2024');
      console.log('   - Le token address est incorrect');
      console.log('\n   💡 Essayez avec un token que vous savez avoir été tradé récemment');
    }
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Instructions d'utilisation
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Usage: node scripts/test-moralis-api.js [tokenAddress] [walletAddress]');
  console.log('');
  console.log('Exemples:');
  console.log('  node scripts/test-moralis-api.js');
  console.log('  node scripts/test-moralis-api.js So11111111111111111111111111111111111111112');
  console.log('  node scripts/test-moralis-api.js <tokenAddress> <walletAddress>');
  console.log('');
  console.log('Prérequis:');
  console.log('  1. Créer un compte sur https://admin.moralis.io/');
  console.log('  2. Obtenir votre API key');
  console.log('  3. Ajouter NEXT_PUBLIC_MORALIS_API_KEY=your_key dans .env.local');
  process.exit(0);
}

testMoralisTokenSwaps(TEST_TOKEN_ADDRESS);
