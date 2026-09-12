   const { PrismaClient } = require('@prisma/client');
   const prisma = new PrismaClient();
   
   (async () => {
     try {
       const result = await prisma.$queryRaw`SELECT 1`;
       console.log('✓ Database connected:', result);
     } catch (err) {
       console.error('✗ Connection failed:', err.message);
     } finally {
       await prisma.$disconnect();
     }
   })();