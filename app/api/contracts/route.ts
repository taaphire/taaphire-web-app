import { NextResponse } from 'next/server';
import { PrismaClient, ActivityType, ContractStatus } from '@prisma/client'; // ✅ Added ContractStatus

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
        const { 
      interviewId, roleBriefId, talentId, employerId, title, 
      contractType, startDate, endDate, workArrangement, 
      scopeOfWork, responsibilities, deliverables, action,
      totalValue: bodyTotalValue // ✅ Capture totalValue from form
    } = body;

    // 1. Check if a contract already exists for this specific interview
    let existingContract = null;
    if (interviewId) {
      existingContract = await prisma.contract.findFirst({
        where: { interviewId },
      });
    }

    // ✅ Calculate total contract value from deliverables
    const finalTotalValue = bodyTotalValue ? Number(bodyTotalValue) : 0;

    // ✅ SINGLE baseData declaration with totalValue and proper enum cast
    const baseData = {
      roleBriefId,
      talentId,
      employerId,
      interviewId: interviewId || null,
      title,
      contractType,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      workArrangement,
      scopeOfWork,
      responsibilities,
      totalValue: finalTotalValue, // ✅ Added here
      status: (action === 'SEND' ? 'PENDING_ACCEPTANCE' : 'DRAFT') as ContractStatus, // ✅ Properly cast
    };

    // ✅ Data for CREATING a new contract
    const createDeliverablesData = {
      create: (deliverables || []).map((d: any) => ({
        title: d.title,
        description: d.description,
        dueDate: new Date(d.dueDate),
        acceptanceCriteria: d.acceptanceCriteria,
        paymentAmount: d.paymentAmount ? Number(d.paymentAmount) : null, // ✅ Save payment amount
        paymentCurrency: 'USD', // ✅ Default currency
      }))
    };

    // ✅ Data for UPDATING an existing contract
    const updateDeliverablesData = {
      deleteMany: {}, 
      create: (deliverables || []).map((d: any) => ({
        title: d.title,
        description: d.description,
        dueDate: new Date(d.dueDate),
        acceptanceCriteria: d.acceptanceCriteria,
        paymentAmount: d.paymentAmount ? Number(d.paymentAmount) : null, // ✅ Save payment amount
        paymentCurrency: 'USD', // ✅ Default currency
      }))
    };

    const activityData = {
      create: {
        userId: employerId,
        userName: body.employerName || 'Employer',
        userRole: 'EMPLOYER',
        type: (action === 'SEND' ? 'CONTRACT_SENT' : 'CONTRACT_CREATED') as ActivityType,
        description: action === 'SEND' ? `Contract sent to talent` : `Draft contract ${existingContract ? 'updated' : 'created'}`,
      }
    };

    let contract;

    if (existingContract) {
      // ✅ UPDATE existing contract
      contract = await prisma.contract.update({
        where: { id: existingContract.id },
        data: {
          ...baseData,
          deliverables: updateDeliverablesData,
          activities: activityData,
        },
        include: { deliverables: true, activities: true }
      });
    } else {
      // ✅ CREATE new contract
      const count = await prisma.contract.count();
      const contractNumber = `TH-CNT-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;

      contract = await prisma.contract.create({
        data: {
          contractNumber,
          ...baseData,
          deliverables: createDeliverablesData,
          activities: activityData,
        },
        include: { deliverables: true, activities: true }
      });
    }

    // If sent, notify talent
    if (action === 'SEND') {
      await prisma.notification.create({
        data: {
          userId: talentId,
          type: 'CONTRACT_READY',
          title: 'New Contract Invitation',
          message: `You have received a contract for ${title}. Please review and accept.`,
          metadata: { contractId: contract.id }
        }
      });
    }

    return NextResponse.json({ contract });
  } catch (error) {
    console.error('Error creating contract:', error);
    return NextResponse.json({ error: 'Failed to create contract' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const userType = searchParams.get('userType');
    const status = searchParams.get('status');
    const contractId = searchParams.get('contractId');

    if (contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: contractId },
        include: {
          deliverables: true,
          activities: { orderBy: { createdAt: 'desc' } },
          talent: { select: { id: true, fullName: true } },
          employer: { select: { id: true, companyName: true } },
          roleBrief: { select: { id: true, title: true } }
        }
      });
      
      if (!contract) {
        return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
      }
      
      return NextResponse.json({ contract });
    }

    if (!userId || !userType) {
      return NextResponse.json({ error: 'User ID and type required' }, { status: 400 });
    }

    const whereClause: any = userType === 'talent' 
      ? { talentId: userId } 
      : { employerId: userId };

    if (status && status !== 'ALL') {
      if (status === 'PENDING') {
        whereClause.status = { in: ['PENDING_ACCEPTANCE', 'CHANGES_REQUESTED'] };
      } else {
        whereClause.status = status;
      }
    }

    const contracts = await prisma.contract.findMany({
      where: whereClause,
      include: {
        deliverables: true,
        activities: { orderBy: { createdAt: 'desc' }, take: 10 },
        talent: { 
          select: { 
            id: true, 
            fullName: true,
            profilePhoto: true 
          } 
        },
        employer: { 
          select: { 
            id: true, 
            companyName: true 
          } 
        },
        roleBrief: { 
          select: { 
            id: true, 
            title: true 
          } 
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ contracts });
  } catch (error) {
    console.error('Error fetching contracts:', error);
    return NextResponse.json({ error: 'Failed to fetch contracts' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const {
      contractId,
      status,
      userId,
      userName,
      userRole,
      description,
      deliverableId,
      deliverableStatus,
      submissionNotes,
      submissionUrl,
    } = body;

    if (!contractId) {
      return NextResponse.json({ error: 'contractId is required' }, { status: 400 });
    }

    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: { deliverables: true, talent: true, employer: true },
    });

    if (!contract) {
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
    }

    // ==========================================
    // 1. DELIVERABLE STATUS UPDATE
    // ==========================================
    if (deliverableId && deliverableStatus) {
      if (userRole === 'TALENT' && contract.talentId !== userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (userRole === 'EMPLOYER' && contract.employerId !== userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
      }

      const updateData: any = { status: deliverableStatus };
      if (deliverableStatus === 'SUBMITTED') {
        updateData.submittedAt = new Date();
        if (submissionNotes) updateData.submissionNotes = submissionNotes;
        if (submissionUrl) updateData.submissionUrl = submissionUrl;
      }
      if (deliverableStatus === 'APPROVED') {
        updateData.approvedAt = new Date();
      }
      if (deliverableStatus === 'CHANGES_REQUESTED' && description) {
        updateData.employerFeedback = description;
      }

      await prisma.contractDeliverable.update({
        where: { id: deliverableId },
        data: updateData,
      });

      await prisma.contractActivity.create({
        data: {
          contractId,
          userId,
          userName: userName || userRole,
          userRole,
          type: (deliverableStatus === 'SUBMITTED' ? 'DELIVERABLE_SUBMITTED' : 
                deliverableStatus === 'APPROVED' ? 'DELIVERABLE_APPROVED' : 'EMPLOYER_REQUESTED_CHANGES') as ActivityType,
          description: description || `Deliverable status changed to ${deliverableStatus}`,
        },
      });

      return NextResponse.json({ success: true, message: 'Deliverable updated' });
    }

    // ==========================================
    // 2. TALENT ACCEPTING OFFER
    // ==========================================
    if (userRole === 'TALENT' && status === 'ACTIVE') {
      if (contract.talentId !== userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (contract.status !== 'PENDING_ACCEPTANCE' && contract.status !== 'CHANGES_REQUESTED') {
        return NextResponse.json({ error: 'Contract is not awaiting acceptance' }, { status: 400 });
      }

      const now = new Date();
      await prisma.$transaction(async (tx) => {
        await tx.contract.update({
          where: { id: contractId },
          data: { 
            status: 'ACTIVE' as ContractStatus, // ✅ Cast
            activatedAt: now 
          },
        });
        await tx.contractActivity.create({
          data: {
            contractId,
            userId,
            userName: userName || 'Talent',
            userRole: 'TALENT',
            type: 'CONTRACT_ACCEPTED' as ActivityType,
            description: description || 'Talent accepted the contract offer.',
          },
        });
      });

      return NextResponse.json({ success: true, message: 'Contract accepted' });
    }

    // ==========================================
    // 3. GENERIC CONTRACT UPDATE & ACTIVITY LOGGING
    // ==========================================
    if (status || description) {
      const updateData: any = {};
      if (status) updateData.status = status as ContractStatus; // ✅ Cast

      await prisma.contract.update({
        where: { id: contractId },
        data: updateData,
      });

      if (userId && userRole && description) {
        await prisma.contractActivity.create({
          data: {
            contractId,
            userId,
            userName: userName || userRole,
            userRole,
            type: (status === 'COMPLETED' ? 'CONTRACT_COMPLETED' : 'PROGRESS_UPDATED') as ActivityType,
            description: description,
          },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PATCH /api/contracts error:', error);
    return NextResponse.json({ error: 'Failed to update contract' }, { status: 500 });
  }
}