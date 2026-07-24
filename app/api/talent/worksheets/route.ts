import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    const talent = await prisma.talentProfile.findUnique({
      where: { email }
    });

    if (!talent) {
      return NextResponse.json({ error: 'Talent not found' }, { status: 404 });
    }

    // Get active contracts
    const contracts = await prisma.employerContract.findMany({
      where: {
        talentId: talent.id,
        status: 'ACTIVE'
      },
      include: {
        roleBrief: true,
        employer: true,
        application: true, // <-- Changed from jobApplications to application
        paymentSchedules: true,
      }
    });

    // Get worksheets
    const worksheets = await prisma.worksheet.findMany({
      where: {
        application: {
          talentId: talent.id
        }
      },
      include: {
        application: {
          include: {
            roleBrief: true,
            employer: true
          }
        }
      },
      orderBy: { submittedAt: 'desc' }
    });

    return NextResponse.json({ contracts, worksheets });
  } catch (error) {
    console.error('Error fetching worksheets:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { applicationId, title, description, hoursWorked, deliverables } = body;

    if (!applicationId || !title || !description || !hoursWorked) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const worksheet = await prisma.worksheet.create({
      data: {
        applicationId,
        title,
        description,
        hoursWorked,
        deliverables,
        status: 'SUBMITTED'
      }
    });

    return NextResponse.json({ success: true, worksheet });
  } catch (error) {
    console.error('Error creating worksheet:', error);
    return NextResponse.json({ error: 'Failed to create worksheet' }, { status: 500 });
  }
}