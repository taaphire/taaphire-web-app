import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const talentId = searchParams.get('talentId');
  
  if (!talentId) return NextResponse.json({ error: 'Missing talentId' }, { status: 400 });

  const accounts = await prisma.talentPaymentAccount.findMany({
    where: { talentId },
    orderBy: { isDefault: 'desc' },
  });
  return NextResponse.json({ accounts });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { talentId, country, bankName, accountNumber, accountName, bankCode, swiftCode, currency, isDefault } = body;

  // If setting as default, unset others
  if (isDefault) {
    await prisma.talentPaymentAccount.updateMany({
      where: { talentId },
      data: { isDefault: false },
    });
  }

  const account = await prisma.talentPaymentAccount.create({
    data: {
      talentId,
      provider: 'flutterwave',
      accountType: 'bank',
      country,
      bankName,
      accountNumber,
      accountName,
      bankCode,
      swiftCode,
      currency,
      isDefault,
    },
  });

  return NextResponse.json({ account }, { status: 201 });
}