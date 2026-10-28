import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { cookies } from 'next/headers';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // ✅ 1. Read the employer_auth cookie set during signup/login
    const cookieStore = await cookies();
    const userId = cookieStore.get('employer_auth')?.value;

    // ✅ 2. If no cookie is present, the user is not authenticated
    if (!userId) {
      return NextResponse.json({ 
        employer: null, 
        roleBriefs: [], 
        contracts: [] 
      });
    }

    // ✅ 3. Fetch the specific employer and their related data
    const employer = await prisma.employer.findUnique({
      where: { userId },
      include: {
        roleBriefs: {
          orderBy: { createdAt: 'desc' },
        },
        contracts: {
          include: {
            talent: true,
            roleBrief: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return NextResponse.json({
      employer: employer || null,
      roleBriefs: employer?.roleBriefs || [],
      contracts: employer?.contracts || [],
    });
  } catch (error) {
    console.error('❌ Dashboard fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard' }, { status: 500 });
  }
}