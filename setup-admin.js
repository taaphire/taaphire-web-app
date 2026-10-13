const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'taaphire1@gmail.com';
  const defaultPassword = 'Admin@12345'; // ⚠️ Change this immediately after first login!
  
  // Hash the password
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  // Check if admin already exists
  const existingAdmin = await prisma.admin.findUnique({
    where: { email: adminEmail }
  });

  if (existingAdmin) {
    console.log(`✅ Admin user ${adminEmail} already exists.`);
    
    // Optional: Force update to ensure MFA is enabled and password is reset
    await prisma.admin.update({
      where: { email: adminEmail },
      data: { 
        passwordHash,
        mfaEnabled: true 
      }
    });
    console.log('🔄 Updated existing admin with new password and MFA enabled.');
  } else {
    // Create new admin
    await prisma.admin.create({
      data: {
        email: adminEmail,
        passwordHash,
        mfaEnabled: true, // Enables the 6-digit email code on login
      }
    });
    console.log(`✅ Successfully created admin user: ${adminEmail}`);
  }
  
  console.log(`\n🔑 Default Password: ${defaultPassword}`);
  console.log('⚠️  Please log in and change this password immediately in Admin Settings!\n');
}

main()
  .catch((e) => {
    console.error('❌ Error setting up admin:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });