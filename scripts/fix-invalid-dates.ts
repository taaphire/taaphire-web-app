import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Fixing invalid postedAt dates...');
  
  // Find jobs with epoch dates (1970)
  const invalidJobs = await prisma.externalJob.findMany({
    where: {
      postedAt: {
        lt: new Date('2020-01-01')
      }
    }
  });
  
  console.log(`Found ${invalidJobs.length} jobs with invalid dates`);
  
  // Update them to random recent dates
  for (const job of invalidJobs) {
    const randomDaysAgo = Math.floor(Math.random() * 30); // Last 30 days
    const newDate = new Date();
    newDate.setDate(newDate.getDate() - randomDaysAgo);
    
    await prisma.externalJob.update({
      where: { id: job.id },
      data: { postedAt: newDate }
    });
  }
  
  console.log('✅ Fixed invalid dates');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());