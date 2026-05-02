import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockDirections = vi.fn();

// Mock the entire module before importing
vi.mock('@googlemaps/google-maps-services-js', () => ({
  Client: class MockClient {
    directions = mockDirections;
  },
  TravelMode: {
    transit: 'transit',
  },
}));

// Import after mocking
const { getTransitDuration } = await import('@/lib/googleMaps');

describe('Google Maps Utilities', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    mockDirections.mockReset();
  });

  describe('getTransitDuration', () => {
    it('should return transit duration for valid route', async () => {
      mockDirections.mockResolvedValue({
        data: {
          status: 'OK',
          routes: [
            {
              legs: [
                {
                  duration: { value: 900 }, // 900 seconds = 15 minutes
                  distance: { text: '5.2 km' },
                  start_address: 'Kings Cross Station, London, UK',
                  end_address: 'Liverpool Street Station, London, UK',
                },
              ],
            },
          ],
        },
      });

      const result = await getTransitDuration(
        'Kings Cross Station, London',
        'Liverpool Street Station, London'
      );

      expect(result).toEqual({
        durationMinutes: 15,
        distance: '5.2 km',
        origin: 'Kings Cross Station, London, UK',
        destination: 'Liverpool Street Station, London, UK',
      });

      expect(mockDirections).toHaveBeenCalledWith({
        params: {
          origin: 'Kings Cross Station, London',
          destination: 'Liverpool Street Station, London',
          mode: 'transit',
          key: 'test-api-key',
        },
      });
    });

    it('should round up duration to nearest minute', async () => {
      mockDirections.mockResolvedValue({
        data: {
          status: 'OK',
          routes: [
            {
              legs: [
                {
                  duration: { value: 661 }, // 11.01 minutes
                  distance: { text: '3 km' },
                  start_address: 'Start',
                  end_address: 'End',
                },
              ],
            },
          ],
        },
      });

      const result = await getTransitDuration('Start', 'End');

      expect(result.durationMinutes).toBe(12); // Rounded up from 11.01
    });

    it('should throw error when API key is not configured', async () => {
      const originalKey = process.env.GOOGLE_MAPS_API_KEY;
      delete process.env.GOOGLE_MAPS_API_KEY;

      await expect(
        getTransitDuration('Origin', 'Destination')
      ).rejects.toThrow('GOOGLE_MAPS_API_KEY is not configured');

      process.env.GOOGLE_MAPS_API_KEY = originalKey;
    });

    it('should throw error when API returns non-OK status', async () => {
      mockDirections.mockResolvedValue({
        data: {
          status: 'ZERO_RESULTS',
          routes: [],
        },
      });

      await expect(
        getTransitDuration('Invalid Origin', 'Invalid Destination')
      ).rejects.toThrow('Google Maps API error: ZERO_RESULTS');
    });

    it('should throw error when no routes are found', async () => {
      mockDirections.mockResolvedValue({
        data: {
          status: 'OK',
          routes: [],
        },
      });

      await expect(
        getTransitDuration('Origin', 'Destination')
      ).rejects.toThrow('No route found');
    });

    it('should handle API network errors', async () => {
      mockDirections.mockRejectedValue(new Error('Network error'));

      await expect(
        getTransitDuration('Origin', 'Destination')
      ).rejects.toThrow('Failed to get transit directions: Network error');
    });

    it('should handle non-Error exceptions', async () => {
      mockDirections.mockRejectedValue('String error');

      await expect(
        getTransitDuration('Origin', 'Destination')
      ).rejects.toThrow();
    });

    it('should handle empty origin', async () => {
      mockDirections.mockResolvedValue({
        data: {
          status: 'INVALID_REQUEST',
          routes: [],
        },
      });

      await expect(getTransitDuration('', 'Destination')).rejects.toThrow();
    });

    it('should handle empty destination', async () => {
      mockDirections.mockResolvedValue({
        data: {
          status: 'INVALID_REQUEST',
          routes: [],
        },
      });

      await expect(getTransitDuration('Origin', '')).rejects.toThrow();
    });

    it('should handle coordinates as input', async () => {
      mockDirections.mockResolvedValue({
        data: {
          status: 'OK',
          routes: [
            {
              legs: [
                {
                  duration: { value: 1200 },
                  distance: { text: '8 km' },
                  start_address: '51.5074, -0.1278',
                  end_address: '51.5155, -0.0922',
                },
              ],
            },
          ],
        },
      });

      const result = await getTransitDuration('51.5074,-0.1278', '51.5155,-0.0922');

      expect(result.durationMinutes).toBe(20);
      expect(mockDirections).toHaveBeenCalledWith({
        params: {
          origin: '51.5074,-0.1278',
          destination: '51.5155,-0.0922',
          mode: 'transit',
          key: 'test-api-key',
        },
      });
    });
  });
});
