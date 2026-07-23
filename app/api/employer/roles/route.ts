import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { employerId, ...roleData } = body;

    let finalEmployerId = employerId;

    // MVP Testing Fallback: If no employerId is provided, fetch the most recent employer
    if (!finalEmployerId) {
      const latestEmployer = await prisma.employer.findFirst({
        orderBy: { createdAt: 'desc' }
      });
      if (latestEmployer) {
        finalEmployerId = latestEmployer.id;
      }
    }

    if (!finalEmployerId) {
      return NextResponse.json({ 
        error: 'No employer profile found. Please complete the employer signup first.' 
      }, { status: 400 });
    }

    // Clean up data for Prisma
    const salaryMin = parseFloat(roleData.salaryMin);
    const salaryMax = parseFloat(roleData.salaryMax);

    // Remove empty strings for optional fields so Prisma doesn't throw validation errors
    if (roleData.startDate === '') delete roleData.startDate;
    if (roleData.experienceLevel === '') delete roleData.experienceLevel;

    const roleBrief = await prisma.roleBrief.create({
      data: {
        employerId: finalEmployerId,
        ...roleData,
        salaryMin: isNaN(salaryMin) ? 0 : salaryMin,
        salaryMax: isNaN(salaryMax) ? 0 : salaryMax,
      },
    });

    console.log('✅ Role Brief created successfully:', roleBrief.id);
    return NextResponse.json({ success: true, roleBrief });
  } catch (error) {
    console.error('❌ Role creation error:', error);
    return NextResponse.json({ error: 'Failed to create role' }, { status: 500 });
  }
}