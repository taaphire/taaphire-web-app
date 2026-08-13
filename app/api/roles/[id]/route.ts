import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> } // ✅ Type params as a Promise
) {
  try {
    // ✅ Await the params to get the ID in Next.js 15+
    const { id } = await params;

    const role = await prisma.roleBrief.findUnique({
      where: { id },
      include: {
        employer: {
          select: {
            companyName: true,
          },
        },
      },
    });

    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    return NextResponse.json(role);
  } catch (error) {
    console.error('Error fetching role:', error);
    return NextResponse.json({ error: 'Failed to fetch role' }, { status: 500 });
  }
}