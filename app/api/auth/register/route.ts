import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '@/lib/auth';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { username, password, email } = await request.json();

    if (!username || !password || !email) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email or username already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    // Create user and set isVerified to true immediately for now
    const user = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        isVerified: true, // BYPASSED FOR DEVELOPMENT
      },
    });

    // Link to existing TalentProfile
    await prisma.talentProfile.update({
      where: { email },
      data: { userId: user.id },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Account created successfully.',
        session: {
          userId: user.id,
          email: user.email,
          username: user.username,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Failed to register user' }, { status: 500 });
  }
}