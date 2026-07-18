import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

type RouteContext = {
  params: Promise<{ id: string }>;
};

// PUT - Update campaign (or launch it, which generates mock metrics)
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role === 'STAFF') {
      return NextResponse.json({ error: 'Forbidden: Staff cannot modify campaigns' }, { status: 403 });
    }

    const { title, goal, platform, audience, generatedCopy, status, metrics } = await request.json();

    const campaign = await prisma.campaign.findUnique({ where: { id } });
    if (!campaign) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    const updatedData: any = {};
    if (title !== undefined) updatedData.title = title;
    if (goal !== undefined) updatedData.goal = goal;
    if (platform !== undefined) updatedData.platform = platform;
    if (audience !== undefined) updatedData.audience = audience;
    if (generatedCopy !== undefined) updatedData.generatedCopy = generatedCopy;
    
    if (status !== undefined) {
      updatedData.status = status;
      // If campaign transitions to ACTIVE or COMPLETED, let's mock some performance metrics!
      if ((status === 'ACTIVE' || status === 'COMPLETED') && !campaign.metrics && !metrics) {
        const sent = Math.floor(Math.random() * 800) + 100;
        const opened = Math.floor(sent * (Math.random() * 0.4 + 0.3)); // 30-70% open rate
        const clicked = Math.floor(opened * (Math.random() * 0.3 + 0.1)); // 10-40% click rate
        const converted = Math.floor(clicked * (Math.random() * 0.25 + 0.05)); // 5-30% conversion
        
        updatedData.metrics = JSON.stringify({ sent, opened, clicked, converted });
      }
    }
    
    if (metrics !== undefined) {
      updatedData.metrics = metrics ? JSON.stringify(metrics) : null;
    }

    const updatedCampaign = await prisma.campaign.update({
      where: { id },
      data: updatedData,
    });

    return NextResponse.json(updatedCampaign);
  } catch (error) {
    console.error('Error updating campaign:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE - Delete campaign (Only OWNER)
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'OWNER') {
      return NextResponse.json({ error: 'Forbidden: Only owners can delete campaigns' }, { status: 403 });
    }

    const campaign = await prisma.campaign.findUnique({ where: { id } });
    if (!campaign) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    await prisma.campaign.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting campaign:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
