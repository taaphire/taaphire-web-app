const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanup() {
  try {
    const email = 'alfredmutuam2022@gmail.com'; // Change to your test email
    
    console.log(' Cleaning up test data for:', email);
    
    // Delete in order (respecting relations)
    await prisma.talentProfile.deleteMany({
      where: { email }
    });
    console.log('✅ Deleted talent profile');
    
    await prisma.user.deleteMany({
      where: { email }
    });
    console.log('✅ Deleted user account');
    
    console.log('🎉 Cleanup complete!');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanup();