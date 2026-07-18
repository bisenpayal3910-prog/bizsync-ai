import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { analyzeSentiment } from '@/lib/ai';
import { getSessionUser } from '@/lib/auth';

// GET all reviews with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rating = searchParams.get('rating');
    const sentiment = searchParams.get('sentiment');
    const status = searchParams.get('status');

    const where: any = {};
    if (rating) where.rating = parseInt(rating);
    if (sentiment) where.sentiment = sentiment;
    if (status) where.status = status;

    const reviews = await prisma.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(reviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST new review (public or manual entry)
export async function POST(request: Request) {
  try {
    const { customerName, rating, content } = await request.json();

    if (!customerName || !rating || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Automatically analyze sentiment
    const sentiment = await analyzeSentiment(content);

    const newReview = await prisma.review.create({
      data: {
        customerName,
        rating: parseInt(rating),
        content,
        sentiment,
        status: 'PENDING',
      },
    });

    return NextResponse.json(newReview, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
