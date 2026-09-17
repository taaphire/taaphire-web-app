import { PrismaClient, EmploymentType, ExperienceLevel, RoleStatus, VerificationStatus } from '@prisma/client';
import { hashPassword } from '../lib/auth'; // ✅ Changed to relative path

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding TaapHire jobs...');

  // 1. Create or Upsert the required User record first
  const testUserEmail = 'test-employer@taaphire.com';
  const testPassword = await hashPassword('password123');

  const testUser = await prisma.user.upsert({
    where: { email: testUserEmail },
    update: {},
    create: {
      email: testUserEmail,
      username: 'testemployer',
      passwordHash: testPassword,
      isVerified: true,
    },
  });

  console.log(`✅ User created/updated: ${testUser.email}`);

  // 2. Create or Upsert the Employer linked to that User
  const testEmployer = await prisma.employer.upsert({
    where: { userId: testUser.id },
    update: {},
    create: {
      userId: testUser.id,
      companyName: 'TechCorp Africa',
      country: 'Kenya',
      isVerified: true,
      verificationStatus: VerificationStatus.APPROVED,
    },
  });

  console.log(`✅ Employer created/updated: ${testEmployer.companyName}`);

  // 3. Create sample jobs
  const jobs = [
    {
      title: 'Senior Frontend Engineer',
      description: 'We are looking for a Senior Frontend Engineer with React expertise to build scalable web applications.',
      country: 'Kenya',
      employmentType: EmploymentType.FULL_TIME,
      salaryMin: 3000,
      salaryMax: 5000,
      currency: 'USD',
      skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS'],
      experienceLevel: ExperienceLevel.SENIOR,
      status: RoleStatus.PUBLISHED,
    },
    {
      title: 'Data Analyst',
      description: 'Join our data team to analyze business metrics and provide actionable insights.',
      country: 'Nigeria',
      employmentType: EmploymentType.CONTRACT,
      salaryMin: 2000,
      salaryMax: 3500,
      currency: 'USD',
      skills: ['Python', 'SQL', 'Power BI', 'Excel'],
      experienceLevel: ExperienceLevel.MID,
      status: RoleStatus.PUBLISHED,
    },
    {
      title: 'UX/UI Designer',
      description: 'Create beautiful and intuitive user interfaces for our mobile and web applications.',
      country: 'Remote',
      employmentType: EmploymentType.FULL_TIME,
      salaryMin: 2500,
      salaryMax: 4000,
      currency: 'USD',
      skills: ['Figma', 'UI Design', 'UX Research', 'Prototyping'],
      experienceLevel: ExperienceLevel.MID,
      status: RoleStatus.PUBLISHED,
    },
    {
      title: 'DevOps Engineer',
      description: 'Manage our cloud infrastructure and CI/CD pipelines.',
      country: 'Ghana',
      employmentType: EmploymentType.FULL_TIME,
      salaryMin: 3500,
      salaryMax: 5500,
      currency: 'USD',
      skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
      experienceLevel: ExperienceLevel.SENIOR,
      status: RoleStatus.PUBLISHED,
    },
    {
      title: 'Mobile Developer (React Native)',
      description: 'Build cross-platform mobile applications for iOS and Android.',
      country: 'South Africa',
      employmentType: EmploymentType.CONTRACT,
      salaryMin: 2500,
      salaryMax: 4000,
      currency: 'USD',
      skills: ['React Native', 'JavaScript', 'Mobile Development'],
      experienceLevel: ExperienceLevel.MID,
      status: RoleStatus.PUBLISHED,
    },
  ];

  for (const job of jobs) {
    await prisma.roleBrief.create({
      data: {
        ...job,
        employerId: testEmployer.id,
        startDate: new Date(),
      },
    });
    console.log(`✅ Created Job: ${job.title}`);
  }

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });