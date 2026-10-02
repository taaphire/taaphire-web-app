import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Syncing wallets with existing payouts...');

  // Get all talents with COMPLETED payouts
  const payouts = await prisma.payout.findMany({
    where: {
      status: 'COMPLETED'
    },
    select: {
      talentId: true,
      amount: true,
      currency: true
    }
  });

  // Group total amount by talentId and currency
  const talentBalances = new Map<string, number>();
  
  payouts.forEach(payout => {
    const key = `${payout.talentId}-${payout.currency || 'USD'}`;
    const current = talentBalances.get(key) || 0;
    talentBalances.set(key, current + payout.amount);
  });

  // Update or create wallets
  for (const [key, totalAmount] of talentBalances.entries()) {
    const [talentId, currency] = key.split('-');
    
    const wallet = await prisma.wallet.upsert({
      where: {
        ownerType_ownerId_currency: {
          ownerType: 'TALENT',
          ownerId: talentId,
          currency: currency
        }
      },
      update: {
        availableBalance: totalAmount
      },
      create: {
        ownerType: 'TALENT',
        ownerId: talentId,
        currency: currency,
        availableBalance: totalAmount,
        pendingBalance: 0
      }
    });

    console.log(`✅ Updated wallet for ${talentId} (${currency}): $${totalAmount}`);
  }

  console.log('✅ Wallet sync complete!');
}

main()
  .catch((e) => {
    console.error('❌ Error syncing wallets:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });