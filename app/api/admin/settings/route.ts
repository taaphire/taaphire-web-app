import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers'; // ✅ Import the cookies helper

export async function GET() {
  // ✅ Use the cookies() helper (async in Next.js 15+)
  const cookieStore = await cookies();
  const adminId = cookieStore.get('admin_auth')?.value;
  
  if (!adminId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const admin = await prisma.admin.findUnique({ 
    where: { id: adminId },
    select: { email: true, mfaEnabled: true }
  });
  
  if (!admin) {
    return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
  }
  
  return NextResponse.json(admin);
}

export async function POST(request: Request) {
  // ✅ Use the cookies() helper
  const cookieStore = await cookies();
  const adminId = cookieStore.get('admin_auth')?.value;
  
  if (!adminId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const updateData: any = {};

  if (body.email) updateData.email = body.email;
  
  if (body.newPassword) {
    if (body.currentPassword) {
      const admin = await prisma.admin.findUnique({ where: { id: adminId } });
      if (!admin) {
        return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
      }
      const isValid = await bcrypt.compare(body.currentPassword, admin.passwordHash);
      if (!isValid) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 401 });
      }
    }
    updateData.passwordHash = await bcrypt.hash(body.newPassword, 10);
  }

  if (body.mfaEnabled !== undefined) {
    updateData.mfaEnabled = body.mfaEnabled;
  }

  await prisma.admin.update({
    where: { id: adminId },
    data: updateData,
  });

  return NextResponse.json({ success: true, message: 'Settings updated successfully' });
}