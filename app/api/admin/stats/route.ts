import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [
      totalProfiles,
      talentCount,
      employerCount,
      recentProfiles,
      skillsData,
      countryData,
      signupsByDateRaw,
      experienceDataRaw,
      completionDataRaw,
    ] = await Promise.all([
      prisma.talentProfile.count(),
      prisma.talentProfile.count(),
      prisma.employer.count(),
      prisma.talentProfile.findMany({ take: 10, orderBy: { createdAt: 'desc' } }),
      prisma.talentProfile.findMany({ select: { skills: true } }),
      prisma.talentProfile.findMany({ select: { countryCode: true } }),
      prisma.talentProfile.findMany({ select: { createdAt: true } }),
      prisma.talentProfile.findMany({ select: { experience: true } }),
      prisma.talentProfile.findMany({ select: { completionPercentage: true } }),
    ]);

    // 1. Top Skills
    const skillCount: Record<string, number> = {};
    skillsData.forEach((entry: any) => {
      if (entry.skills && Array.isArray(entry.skills)) {
        entry.skills.forEach((skill: string) => {
          skillCount[skill] = (skillCount[skill] || 0) + 1;
        });
      }
    });
    const topSkills = Object.entries(skillCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    // 2. Top Countries
    const countryCount: Record<string, number> = {};
    countryData.forEach((entry: any) => {
      const code = entry.countryCode || 'Unknown';
      countryCount[code] = (countryCount[code] || 0) + 1;
    });
    const topCountries = Object.entries(countryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    // 3. Signups By Date
    const dateCount: Record<string, number> = {};
    signupsByDateRaw.forEach((entry: any) => {
      const dateStr = new Date(entry.createdAt).toISOString().split('T')[0]; // YYYY-MM-DD
      dateCount[dateStr] = (dateCount[dateStr] || 0) + 1;
    });
    const signupsByDate = Object.entries(dateCount)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }));

    // 4. Experience Distribution
    const expCount: Record<string, number> = {};
    experienceDataRaw.forEach((entry: any) => {
      const exp = entry.experience || 'UNKNOWN';
      expCount[exp] = (expCount[exp] || 0) + 1;
    });
    const expOrder = ['ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'LEAD', 'EXPERT', 'UNKNOWN'];
    const experienceDistribution = Object.entries(expCount)
      .sort(([a], [b]) => expOrder.indexOf(a) - expOrder.indexOf(b))
      .map(([name, count]) => ({ name, count }));

    // 5. Completion Rate Distribution (NEW)
    const compCount = { '0-25%': 0, '26-50%': 0, '51-75%': 0, '76-100%': 0 };
    completionDataRaw.forEach((entry: any) => {
      const pct = entry.completionPercentage || 0;
      if (pct <= 25) compCount['0-25%']++;
      else if (pct <= 50) compCount['26-50%']++;
      else if (pct <= 75) compCount['51-75%']++;
      else compCount['76-100%']++;
    });
    const completionDistribution = Object.entries(compCount).map(([name, count]) => ({ name, count }));

    return NextResponse.json({
      totalSignups: totalProfiles,
      talentCount,
      hiringCount: employerCount,
      recentSignups: recentProfiles,
      topSkills,
      topCountries,
      signupsByDate,
      experienceDistribution,
      completionDistribution,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}