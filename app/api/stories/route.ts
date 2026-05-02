import { NextRequest, NextResponse } from 'next/server';
import { getStoriesByDuration } from '@/lib/stories';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const durationParam = searchParams.get('duration');
    const toleranceParam = searchParams.get('tolerance');
    
    if (!durationParam) {
      return NextResponse.json(
        { error: 'Duration parameter is required' },
        { status: 400 }
      );
    }
    
    const duration = parseInt(durationParam, 10);
    const tolerance = toleranceParam ? parseInt(toleranceParam, 10) : 3;
    
    if (isNaN(duration) || duration <= 0) {
      return NextResponse.json(
        { error: 'Invalid duration value' },
        { status: 400 }
      );
    }
    
    const stories = getStoriesByDuration(duration, tolerance);
    
    return NextResponse.json({ stories, count: stories.length });
  } catch (error) {
    console.error('Stories API error:', error);
    
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to fetch stories',
      },
      { status: 500 }
    );
  }
}
