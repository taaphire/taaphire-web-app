const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.talentProfile.updateMany({
    data: {
      isVerified: true,
      verificationStatus: 'APPROVED',
      trustScore: 50,
      idVerificationStatus: undefined, // Clears the old field if it exists
      livenessVerificationStatus: undefined, // Clears the old field if it exists
    },
  });
  console.log('✅ All profiles updated to simplified verification!');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());