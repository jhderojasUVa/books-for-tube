import { Client, TravelMode } from '@googlemaps/google-maps-services-js';

const client = new Client({});

export interface TransitResult {
  durationMinutes: number;
  distance: string;
  origin: string;
  destination: string;
}

export async function getTransitDuration(
  origin: string,
  destination: string
): Promise<TransitResult> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  
  if (!apiKey) {
    throw new Error('GOOGLE_MAPS_API_KEY is not configured');
  }
  
  try {
    const response = await client.directions({
      params: {
        origin,
        destination,
        mode: TravelMode.transit,
        key: apiKey,
      },
    });
    
    if (response.data.status !== 'OK') {
      throw new Error(`Google Maps API error: ${response.data.status}`);
    }
    
    const route = response.data.routes[0];
    if (!route) {
      throw new Error('No route found');
    }
    
    const leg = route.legs[0];
    const durationSeconds = leg.duration.value;
    const durationMinutes = Math.ceil(durationSeconds / 60);
    
    return {
      durationMinutes,
      distance: leg.distance.text,
      origin: leg.start_address,
      destination: leg.end_address,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to get transit directions: ${error.message}`);
    }
    throw error;
  }
}
