import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '@/lib/auth';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // ✅ Log the incoming data to help debug
    console.log('📥 Received signup payload:', { 
      email: body.email, 
      username: body.username, 
      companyName: body.companyName 
    });

    const { 
      email, 
      username, 
      password, 
      companyName, 
      companySize, 
      industry, 
      country, 
      website, 
      taxId, 
      billingEmail 
    } = body;

    // ✅ Validate required fields
    if (!email || !username || !password || !companyName || !country) {
      console.warn('⚠️ Missing required fields in payload');
      return NextResponse.json({ error: 'Missing required fields. Please check the form.' }, { status: 400 });
    }

    // 1. Check if user already exists by email
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      console.warn('⚠️ Signup blocked: Email already exists:', email);
      return NextResponse.json({ 
        error: 'An account with this email already exists. Please try logging in instead.' 
      }, { status: 400 });
    }

    // 2. Hash password
    const passwordHash = await hashPassword(password);

    // 3. Create User with MFA enabled by default for security
    const newUser = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        isVerified: true,
        mfaEnabled: true,
      }
    });

    // 4. Create Employer profile
    await prisma.employer.create({
      data: {
        userId: newUser.id,
        companyName,
        companySize: companySize || null,
        industry: industry || null,
        country,
        website: website || null,
        taxId: taxId || null,
        billingEmail: billingEmail || email,
      },
    });

    console.log('✅ Employer account created successfully for:', email);
    return NextResponse.json({ 
      success: true, 
      message: 'Account created successfully. Please log in to verify your identity.' 
    });
    
  } catch (error: any) {
    console.error('❌ Employer signup error:', error);
    
    // ✅ Catch Prisma unique constraint violations (e.g., username already taken)
    if (error.code === 'P2002') {
      const target = error.meta?.target?.[0];
      return NextResponse.json({ 
        error: `This ${target} is already taken. Please choose a different one.` 
      }, { status: 400 });
    }
    
    return NextResponse.json({ error: 'Failed to create employer account' }, { status: 500 });
  }
}