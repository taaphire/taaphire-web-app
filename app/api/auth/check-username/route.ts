import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username');

  if (!username || username.length < 3) {
    return NextResponse.json({ exists: false });
  }

  const user = await prisma.user.findUnique({
    where: { username },
  });

  return NextResponse.json({ exists: !!user });
}