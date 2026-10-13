import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [talents, employers] = await Promise.all([
      prisma.talentProfile.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          countryCode: true,
          country: true,
          profileLevel: true,
          completionPercentage: true,
          experience: true,
          createdAt: true,
          isVerified: true,
          skills: true, // ✅ ADDED: This was missing!
        }
      }),
      prisma.employer.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          companyName: true,
          country: true,
          createdAt: true,
          isVerified: true,
          user: {
            select: {
              email: true
            }
          }
        }
      })
    ]);

    const formattedEmployers = employers.map((e: any) => ({
      id: e.id,
      fullName: e.companyName,
      email: e.user?.email || 'No email',
      phone: '',
      countryCode: '',
      country: e.country,
      profileLevel: e.isVerified ? 'VERIFIED' : 'REGISTERED',
      completionPercentage: e.isVerified ? 100 : 50,
      experience: 'N/A',
      createdAt: e.createdAt,
      isVerified: e.isVerified,
      audience: 'HIRING' as const,
      skills: [], // Employers don't have skills
    }));

    const formattedTalents = talents.map((t: any) => ({
      ...t,
      audience: 'TALENT' as const,
    }));

    const allSignups = [...formattedTalents, ...formattedEmployers].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json(allSignups);
  } catch (error) {
    console.error('Error fetching signups:', error);
    return NextResponse.json({ error: 'Failed to fetch signups' }, { status: 500 });
  }
}