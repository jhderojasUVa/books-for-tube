import { NextRequest, NextResponse } from 'next/server';
import { getTransitDuration } from '@/lib/googleMaps';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { origin, destination } = body;
    
    if (!origin || !destination) {
      return NextResponse.json(
        { error: 'Origin and destination are required' },
        { status: 400 }
      );
    }
    
    const result = await getTransitDuration(origin, destination);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Transit API error:', error);
    
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to get transit directions',
      },
      { status: 500 }
    );
  }
}
