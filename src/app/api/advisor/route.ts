import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { generateAdvisorAdvice } from '@/lib/ai';
import { getSessionUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch metrics to feed the AI
    const reviews = await prisma.review.findMany({});
    const appointmentsCount = await prisma.appointment.count({
      where: { status: { in: ['CONFIRMED', 'RESCHEDULED'] } }
    });
    const campaignsCount = await prisma.campaign.count({
      where: { status: 'ACTIVE' }
    });

    const reviewsCount = reviews.length;
    const avgRating = reviewsCount > 0 
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviewsCount
      : 5.0;

    // Generate strategic suggestions
    const recommendations = await generateAdvisorAdvice(
      reviewsCount,
      avgRating,
      appointmentsCount,
      campaignsCount
    );

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error('Error generating advisor suggestions:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
