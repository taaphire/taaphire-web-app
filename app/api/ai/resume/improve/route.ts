import { NextResponse } from 'next/server';
import { getUserSession } from '@/lib/auth';
import { improveResume } from '@/lib/ai/gemini';

export async function POST(request: Request) {
  try {
    const session = getUserSession();
    if (!session?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { extractedText } = await request.json();
    if (!extractedText) return NextResponse.json({ error: 'No text provided' }, { status: 400 });

    const improved = await improveResume(extractedText);
    return NextResponse.json(improved);
  } catch (error) {
    console.error('Resume improvement error:', error);
    return NextResponse.json({ error: 'AI service temporarily unavailable' }, { status: 500 });
  }
}