import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Fetch ALL profiles that have any verification activity (not just pending/resubmit)
    // This allows the Admin UI to sort them into Approved, Rejected, and Resubmit tabs.
    const profiles = await prisma.talentProfile.findMany({
      where: {
        OR: [
          { idVerificationStatus: { not: 'NOT_SUBMITTED' } },
          { livenessVerificationStatus: { not: 'NOT_SUBMITTED' } }
        ]
      },
      select: {
        id: true, 
        fullName: true, 
        email: true, 
        profilePhoto: true,
        governmentIdUrl: true, 
        livenessCheckUrl: true,
        idVerificationStatus: true, 
        livenessVerificationStatus: true,
        idVerificationNotes: true,
        livenessVerificationNotes: true,
        idVerificationUpdatedAt: true,
        livenessVerificationUpdatedAt: true,
      }
    });

    // Flatten into independent verification tasks so ID and Liveness can be in different tabs
    const tasks = [];
    for (const p of profiles) {
      if (p.idVerificationStatus !== 'NOT_SUBMITTED') {
        tasks.push({
          taskId: `${p.id}-id`,
          talentId: p.id,
          name: p.fullName,
          email: p.email,
          profilePhoto: p.profilePhoto,
          type: 'ID' as const,
          status: p.idVerificationStatus,
          url: p.governmentIdUrl,
          notes: p.idVerificationNotes,
          updatedAt: p.idVerificationUpdatedAt,
        });
      }
      if (p.livenessVerificationStatus !== 'NOT_SUBMITTED') {
        tasks.push({
          taskId: `${p.id}-liveness`,
          talentId: p.id,
          name: p.fullName,
          email: p.email,
          profilePhoto: p.profilePhoto,
          type: 'LIVENESS' as const,
          status: p.livenessVerificationStatus,
          url: p.livenessCheckUrl,
          notes: p.livenessVerificationNotes,
          updatedAt: p.livenessVerificationUpdatedAt,
        });
      }
    }

    return NextResponse.json(tasks);
  } catch (error) {
    console.error('Error fetching verifications:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { talentId, type, action, reason } = await request.json(); 
    // type: 'ID' or 'LIVENESS', action: 'APPROVE' | 'REJECT' | 'RESUBMIT'

    if (!talentId || !type || !['APPROVE', 'REJECT', 'RESUBMIT'].includes(action)) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const profile = await prisma.talentProfile.findUnique({ where: { id: talentId } });
    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

    const prevIdStatus = profile.idVerificationStatus;
    const prevLivenessStatus = profile.livenessVerificationStatus;
    
    const updateData: any = {};
    const isId = type === 'ID';

    // 1. Update specific status, notes, and timestamps
    if (isId) {
      updateData.idVerificationStatus = action;
      updateData.idVerificationNotes = reason || null;
      updateData.idVerificationUpdatedAt = new Date();
      if (action === 'REJECT' || action === 'RESUBMIT') {
        updateData.governmentIdUrl = null; // Clear so they can re-upload
      }
    } else {
      updateData.livenessVerificationStatus = action;
      updateData.livenessVerificationNotes = reason || null;
      updateData.livenessVerificationUpdatedAt = new Date();
      if (action === 'REJECT' || action === 'RESUBMIT') {
        updateData.livenessCheckUrl = null; // Clear so they can resubmit link
      }
    }

    // 2. Calculate new derived states
    const newIdStatus = isId ? action : prevIdStatus;
    const newLivenessStatus = isId ? prevLivenessStatus : action;

    let trustScore = 0;
    let isVerified = false;
    let overallStatus = 'NOT_SUBMITTED';

    // Trust Score Rules
    if (newIdStatus === 'APPROVED' && newLivenessStatus === 'APPROVED') {
      trustScore = 50;
      isVerified = true;
      overallStatus = 'APPROVED';
    } else if (newIdStatus === 'APPROVED' && newLivenessStatus !== 'APPROVED') {
      trustScore = 30;
      isVerified = false;
    } else if (newIdStatus !== 'APPROVED' && newLivenessStatus === 'APPROVED') {
      trustScore = 20;
      isVerified = false;
    } else {
      trustScore = 0;
      isVerified = false;
    }

    // Overall Status Priority: REJECTED > RESUBMIT > PENDING > APPROVED > NOT_SUBMITTED
    const statuses = [newIdStatus, newLivenessStatus];
    if (statuses.includes('REJECTED')) overallStatus = 'REJECTED';
    else if (statuses.includes('RESUBMIT')) overallStatus = 'RESUBMIT';
    else if (statuses.includes('PENDING')) overallStatus = 'PENDING';
    else if (statuses.every(s => s === 'APPROVED')) overallStatus = 'APPROVED';
    
    updateData.trustScore = trustScore;
    updateData.isVerified = isVerified;
    updateData.verificationStatus = overallStatus;
    if (isVerified && !profile.verifiedAt) {
      updateData.verifiedAt = new Date();
    }

    // 3. Execute Update & Create Audit History in a Transaction
    await prisma.$transaction(async (tx) => {
      await tx.talentProfile.update({ 
        where: { id: talentId }, 
        data: updateData 
      });
      
      await tx.verificationAudit.create({
        data: {
          talentId,
          verificationType: type,
          previousStatus: isId ? prevIdStatus : prevLivenessStatus,
          newStatus: action,
          adminUser: 'Admin', // Replace with actual admin user ID when auth is fully implemented
          reason: reason || null,
        }
      });
    });

    return NextResponse.json({ 
      success: true, 
      message: `${type} ${action.toLowerCase()}d successfully` 
    });
  } catch (error) {
    console.error('Error updating verification status:', error);
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
  }
}