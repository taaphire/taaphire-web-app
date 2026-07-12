import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

// Singleton pattern for PrismaClient (prevents multiple instances during hot reload)
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export async function POST(request: Request) {
  try {
    console.log('📥 API: Received waitlist submission');
    
    const body = await request.json();
    console.log('📋 API: Parsed body:', body);
    
    // ✅ ADD THE NEW FIELDS HERE
    const { 
      fullName, 
      email, 
      phone, 
      countryCode, 
      audience, 
      skills, 
      company, 
      role,
      yearsOfExperience,  // ← NEW
      seniorityLevel,     // ← NEW
      linkedinUrl,        // ← NEW
      dribbbleUrl         // ← NEW
    } = body;

    // Validation
    if (!fullName || !email || !phone || !audience || !skills || skills.length === 0) {
      console.log('❌ API: Validation failed - missing fields');
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check for duplicate email
    console.log('🔍 API: Checking for duplicate email:', email);
    const existing = await prisma.waitlist.findUnique({
      where: { email },
    });

    if (existing) {
      console.log('⚠️ API: Email already exists:', email);
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    // Create waitlist entry
    console.log('💾 API: Creating waitlist entry...');
    const waitlistEntry = await prisma.waitlist.create({
      data: {
        fullName,
        email,
        phone,
        countryCode,
        audience: audience as 'TALENT' | 'HIRING',
        skills,
        company: company || null,
        role: role || null,
        // ✅ ADD THE NEW FIELDS HERE
        yearsOfExperience: yearsOfExperience || null,  // ← NEW
        seniorityLevel: seniorityLevel || null,        // ← NEW
        linkedinUrl: linkedinUrl || null,              // ← NEW
        dribbbleUrl: dribbbleUrl || null,              // ← NEW
      },
    });

    console.log('✅ API: Successfully created entry:', waitlistEntry.id);
    console.log('📊 API: Saved data:', {
      yearsOfExperience,
      seniorityLevel,
      linkedinUrl,
      dribbbleUrl
    });

    return NextResponse.json({
      success: true,
      data: waitlistEntry,
    });
  } catch (error) {
    console.error('❌ API ERROR:', error);
    console.error('❌ API ERROR DETAILS:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
        hint: 'Check the server console for detailed error logs'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    console.log('📥 API: Fetching waitlist data');
    
    const waitlist = await prisma.waitlist.findMany({
      orderBy: { createdAt: 'desc' },
    });

    console.log('✅ API: Found', waitlist.length, 'entries');

    return NextResponse.json({ 
      data: waitlist,
      count: waitlist.length 
    });
  } catch (error) {
    console.error('❌ API ERROR (GET):', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}