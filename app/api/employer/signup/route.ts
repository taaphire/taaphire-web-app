import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '@/lib/auth';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, billingEmail, ...employerData } = body;

    let finalUserId = userId;

    // If no userId is provided, try to find existing user by billingEmail
    if (!finalUserId && billingEmail) {
      // First check if user with this email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: billingEmail }
      });

      if (existingUser) {
        finalUserId = existingUser.id;
        console.log('ℹ️ Using existing user for employer:', finalUserId);
      } else {
        // Create new user if none exists
        const mockUsername = `employer_${Date.now()}`;
        const mockPassword = await hashPassword('TestPassword123!');
        
        const newUser = await prisma.user.create({
          data: {
            email: billingEmail,
            username: mockUsername,
            passwordHash: mockPassword,
            isVerified: true,
          }
        });
        finalUserId = newUser.id;
        console.log('✅ Created new user for employer:', finalUserId);
      }
    }

    if (!finalUserId) {
      return NextResponse.json({ error: 'User ID or Billing Email is required' }, { status: 400 });
    }

    // Create employer with valid userId
    const employer = await prisma.employer.create({
      data: {
        userId: finalUserId,
        billingEmail,
        ...employerData,
      },
    });

    console.log('✅ Employer created successfully:', employer.id);
    return NextResponse.json({ success: true, employer });
  } catch (error) {
    console.error('❌ Employer signup error:', error);
    return NextResponse.json({ error: 'Failed to create employer' }, { status: 500 });
  }
}