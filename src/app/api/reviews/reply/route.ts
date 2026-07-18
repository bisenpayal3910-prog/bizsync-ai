import { NextRequest, NextResponse } from 'next/server';
import { generateReviewReply } from '@/lib/ai';
import { getSessionUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'OWNER' && user.role !== 'MANAGER') {
      return NextResponse.json({ error: 'Forbidden: Only owners and managers can reply to reviews' }, { status: 403 });
    }

    const { reviewContent, reviewerName, tone } = await request.json();

    if (!reviewContent || !reviewerName || !tone) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const draft = await generateReviewReply(reviewContent, reviewerName, tone);

    return NextResponse.json({ draft });
  } catch (error) {
    console.error('Error generating reply draft:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
