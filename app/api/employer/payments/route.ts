// import { NextResponse } from 'next/server';
// import { PrismaClient } from '@prisma/client';

// const prisma = new PrismaClient();

// export async function GET() {
//   try {
//     const schedules = await prisma.paymentSchedule.findMany({
//       where: {
//         status: { in: ['PENDING', 'PROCESSING'] }
//       },
//       include: {
//         contract: {
//           include: {
//             talent: true,
//             roleBrief: true
//           }
//         }
//       },
//       orderBy: { dueDate: 'asc' }
//     });

//     return NextResponse.json({ schedules });
//   } catch (error) {
//     console.error('Error fetching schedules:', error);
//     return NextResponse.json({ error: 'Failed to fetch schedules' }, { status: 500 });
//   }
// }
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    { error: 'Payment schedules feature is still in development' }, 
    { status: 501 }
  );
}