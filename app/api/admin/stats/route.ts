import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // ✅ Use the shared singleton

export async function GET() {
  try {
    const [
      totalSignups,
      talentCount,
      hiringCount,
      recentSignups,
      skillsData,
      countryData,
      signupsByDate,
    ] = await Promise.all([
      prisma.waitlist.count(),
      prisma.waitlist.count({ where: { audience: 'TALENT' } }),
      prisma.waitlist.count({ where: { audience: 'HIRING' } }),
      prisma.waitlist.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.waitlist.findMany({
        select: { skills: true },
      }),
      prisma.waitlist.findMany({
        select: { countryCode: true },
      }),
      prisma.waitlist.groupBy({
        by: ['createdAt'],
        _count: { id: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    // Process skills data
    const skillCount: Record<string, number> = {};
    skillsData.forEach((entry: any) => {
      entry.skills.forEach((skill: string) => {
        skillCount[skill] = (skillCount[skill] || 0) + 1;
      });
    });
    const topSkills = Object.entries(skillCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    // Process country data
    const countryCount: Record<string, number> = {};
    countryData.forEach((entry: any) => {
      countryCount[entry.countryCode] = (countryCount[entry.countryCode] || 0) + 1;
    });
    const topCountries = Object.entries(countryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    // Process signups by date
    const signupsByDateFormatted = signupsByDate.map((item: any) => ({
      date: new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count: item._count.id,
    }));

    return NextResponse.json({
      totalSignups,
      talentCount,
      hiringCount,
      recentSignups,
      topSkills,
      topCountries,
      signupsByDate: signupsByDateFormatted,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}