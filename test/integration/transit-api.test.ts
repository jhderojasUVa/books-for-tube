import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '@/app/api/transit/route';
import { getTransitDuration } from '@/lib/googleMaps';
import { NextRequest } from 'next/server';

vi.mock('@/lib/googleMaps');

describe('Transit API Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/transit', () => {
    it('should return transit duration for valid request', async () => {
      const mockTransitResult = {
        durationMinutes: 25,
        distance: '10 km',
        origin: 'Kings Cross, London, UK',
        destination: 'Oxford Circus, London, UK',
      };

      vi.mocked(getTransitDuration).mockResolvedValue(mockTransitResult);

      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: JSON.stringify({
          origin: 'Kings Cross, London',
          destination: 'Oxford Circus, London',
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual(mockTransitResult);
      expect(getTransitDuration).toHaveBeenCalledWith(
        'Kings Cross, London',
        'Oxford Circus, London'
      );
    });

    it('should return 400 when origin is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: JSON.stringify({
          destination: 'Oxford Circus, London',
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Origin and destination are required');
      expect(getTransitDuration).not.toHaveBeenCalled();
    });

    it('should return 400 when destination is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: JSON.stringify({
          origin: 'Kings Cross, London',
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Origin and destination are required');
      expect(getTransitDuration).not.toHaveBeenCalled();
    });

    it('should return 400 when both origin and destination are missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Origin and destination are required');
    });

    it('should return 500 when getTransitDuration throws error', async () => {
      vi.mocked(getTransitDuration).mockRejectedValue(
        new Error('Google Maps API error: ZERO_RESULTS')
      );

      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: JSON.stringify({
          origin: 'Invalid Location 123',
          destination: 'Invalid Location 456',
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toContain('Google Maps API error');
    });

    it('should handle empty string origin', async () => {
      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: JSON.stringify({
          origin: '',
          destination: 'Oxford Circus, London',
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Origin and destination are required');
    });

    it('should handle empty string destination', async () => {
      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: JSON.stringify({
          origin: 'Kings Cross, London',
          destination: '',
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Origin and destination are required');
    });

    it('should handle invalid JSON', async () => {
      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: 'invalid json',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBeDefined();
    });

    it('should handle network timeout errors', async () => {
      vi.mocked(getTransitDuration).mockRejectedValue(new Error('Network timeout'));

      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: JSON.stringify({
          origin: 'Kings Cross, London',
          destination: 'Oxford Circus, London',
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toContain('Network timeout');
    });

    it('should handle coordinates as input', async () => {
      const mockTransitResult = {
        durationMinutes: 15,
        distance: '5 km',
        origin: '51.5074, -0.1278',
        destination: '51.5155, -0.0922',
      };

      vi.mocked(getTransitDuration).mockResolvedValue(mockTransitResult);

      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: JSON.stringify({
          origin: '51.5074,-0.1278',
          destination: '51.5155,-0.0922',
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual(mockTransitResult);
    });

    it('should handle non-Error exceptions', async () => {
      vi.mocked(getTransitDuration).mockRejectedValue('Unknown error');

      const request = new NextRequest('http://localhost:3000/api/transit', {
        method: 'POST',
        body: JSON.stringify({
          origin: 'Origin',
          destination: 'Destination',
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to get transit directions');
    });
  });
});
