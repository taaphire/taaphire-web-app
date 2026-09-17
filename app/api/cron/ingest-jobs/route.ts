import { NextResponse } from 'next/server';
import { ingestExternalJobs } from '@/lib/jobs/ingestion';

export const maxDuration = 300; // Allow up to 5 minutes for the script to run

export async function GET(request: Request) {
  // 1. Security: Verify this is a legitimate Cron request
  const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return new Response('Unauthorized', { status: 401 });
    }

  try {
    console.log(' [CRON] Starting scheduled job ingestion...');
    
    // 2. Run the ingestion pipeline
    await ingestExternalJobs();
    
    return NextResponse.json({ success: true, message: 'Ingestion completed' });
  } catch (error) {
    console.error('❌ [CRON] Ingestion failed:', error);
    return NextResponse.json({ success: false, error: 'Ingestion failed' }, { status: 500 });
  }
}