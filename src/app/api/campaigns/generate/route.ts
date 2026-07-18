import { NextRequest, NextResponse } from 'next/server';
import { generateCampaignCopy } from '@/lib/ai';
import { getSessionUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role === 'STAFF') {
      return NextResponse.json({ error: 'Forbidden: Staff cannot generate campaigns' }, { status: 403 });
    }

    const { title, goal, platform, audience } = await request.json();

    if (!title || !goal || !platform || !audience) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const copy = await generateCampaignCopy(title, goal, platform, audience);

    return NextResponse.json({ copy });
  } catch (error) {
    console.error('Error generating campaign copy:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
