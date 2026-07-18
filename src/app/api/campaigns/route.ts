import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

// GET all campaigns
export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role === 'STAFF') {
      return NextResponse.json({ error: 'Forbidden: Staff cannot access marketing campaigns' }, { status: 403 });
    }

    const campaigns = await prisma.campaign.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(campaigns);
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST create campaign
export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role === 'STAFF') {
      return NextResponse.json({ error: 'Forbidden: Staff cannot create marketing campaigns' }, { status: 403 });
    }

    const { title, goal, platform, audience, generatedCopy, status, metrics } = await request.json();

    if (!title || !goal || !platform || !audience) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newCampaign = await prisma.campaign.create({
      data: {
        title,
        goal,
        platform,
        audience,
        generatedCopy: generatedCopy || null,
        status: status || 'DRAFT',
        metrics: metrics ? JSON.stringify(metrics) : null,
      },
    });

    return NextResponse.json(newCampaign, { status: 201 });
  } catch (error) {
    console.error('Error creating campaign:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
