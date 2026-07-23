import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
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
        trustScore: true,
        isVerified: true,
        verificationStatus: true,
      }
    });

    // Flatten into independent verification tasks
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
    const body = await request.json();
    console.log('📥 Admin verification request:', body);
    
    const { talentId, type, action, reason } = body;

    if (!talentId || !type || !['APPROVE', 'REJECT', 'RESUBMIT', 'PENDING'].includes(action)) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const profile = await prisma.talentProfile.findUnique({ where: { id: talentId } });
    if (!profile) {
      console.error('❌ Profile not found:', talentId);
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    console.log('📄 Current profile status:', { 
      idStatus: profile.idVerificationStatus, 
      livenessStatus: profile.livenessVerificationStatus 
    });

    const updateData: any = {};
    const isId = type === 'ID';

    // FIX: Map frontend action to the exact Prisma VerificationStatus enum value
    const statusMap: Record<string, string> = {
      'APPROVE': 'APPROVED',
      'REJECT': 'REJECTED',
      'RESUBMIT': 'RESUBMIT',
      'PENDING': 'PENDING'
    };
    const newStatus = statusMap[action] || action;

    // Update specific status, notes, and timestamps
    if (isId) {
      updateData.idVerificationStatus = newStatus;
      updateData.idVerificationNotes = reason || null;
      updateData.idVerificationUpdatedAt = new Date();
      if (action === 'REJECT' || action === 'RESUBMIT') {
        updateData.governmentIdUrl = null;
      }
    } else {
      updateData.livenessVerificationStatus = newStatus;
      updateData.livenessVerificationNotes = reason || null;
      updateData.livenessVerificationUpdatedAt = new Date();
      if (action === 'REJECT' || action === 'RESUBMIT') {
        updateData.livenessCheckUrl = null;
      }
    }

    // Calculate new derived states using the mapped enum values
    const finalIdStatus = isId ? newStatus : profile.idVerificationStatus;
    const finalLivenessStatus = isId ? profile.livenessVerificationStatus : newStatus;

    console.log('🔄 New statuses:', { finalIdStatus, finalLivenessStatus });

    let trustScore = 0;
    let isVerified = false;
    let overallStatus = 'NOT_SUBMITTED';

    // Trust Score Rules per PRFAQ
    if (finalIdStatus === 'APPROVED' && finalLivenessStatus === 'APPROVED') {
      trustScore = 50;
      isVerified = true;
      overallStatus = 'APPROVED';
    } else if (finalIdStatus === 'APPROVED' && finalLivenessStatus !== 'APPROVED') {
      trustScore = 30;
      isVerified = false;
    } else if (finalIdStatus !== 'APPROVED' && finalLivenessStatus === 'APPROVED') {
      trustScore = 20;
      isVerified = false;
    } else {
      trustScore = 0;
      isVerified = false;
    }

    // Overall Status Priority: REJECTED > RESUBMIT > PENDING > APPROVED > NOT_SUBMITTED
    const statuses = [finalIdStatus, finalLivenessStatus];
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

    console.log('📝 Update data:', updateData);

    // Execute Update & Create Audit History
    await prisma.$transaction(async (tx) => {
      await tx.talentProfile.update({ 
        where: { id: talentId }, 
        data: updateData 
      });
      
      await tx.verificationAudit.create({
        data: {
          talentId,
          verificationType: type,
          previousStatus: isId ? profile.idVerificationStatus : profile.livenessVerificationStatus,
          newStatus: newStatus, // Use the mapped enum value here too
          adminUser: 'Admin',
          reason: reason || null,
        }
      });
    });

    console.log('✅ Verification updated successfully');
    
    return NextResponse.json({ 
      success: true, 
      message: `${type} ${action.toLowerCase()}d successfully`,
      updatedData: {
        trustScore,
        isVerified,
        overallStatus
      }
    });
  } catch (error) {
    console.error('❌ Error updating verification status:', error);
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
  }
}