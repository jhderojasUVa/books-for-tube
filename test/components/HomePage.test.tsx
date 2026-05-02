import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Home from '@/app/page';

// Mock fetch globally
global.fetch = vi.fn();

describe('HomePage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (global.fetch as any).mockClear();
  });

  describe('Initial Rendering', () => {
    it('should render the main heading', () => {
      render(<Home />);
      
      const heading = screen.getByRole('heading', { name: /books for tube/i });
      expect(heading).toBeInTheDocument();
    });

    it('should render tagline', () => {
      render(<Home />);
      
      expect(screen.getByText(/find the perfect read for your journey/i)).toBeInTheDocument();
    });

    it('should render location input fields', () => {
      render(<Home />);
      
      expect(screen.getByPlaceholderText(/enter origin or use gps/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/enter destination/i)).toBeInTheDocument();
    });

    it('should render GPS button', () => {
      render(<Home />);
      
      const gpsButton = screen.getByRole('button', { name: /gps/i });
      expect(gpsButton).toBeInTheDocument();
    });

    it('should render submit button', () => {
      render(<Home />);
      
      const submitButton = screen.getByRole('button', { name: /find stories/i });
      expect(submitButton).toBeInTheDocument();
    });

    it('should render footer', () => {
      render(<Home />);
      
      expect(screen.getByText(/making every journey a story/i)).toBeInTheDocument();
    });

    it('should have required attributes on inputs', () => {
      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      
      expect(originInput).toBeRequired();
      expect(destInput).toBeRequired();
    });
  });

  describe('GPS Location Functionality', () => {
    it('should populate origin with GPS coordinates when GPS button is clicked', async () => {
      const mockGeolocation = {
        getCurrentPosition: vi.fn((success) =>
          success({
            coords: {
              latitude: 51.5074,
              longitude: -0.1278,
            },
          })
        ),
      };
      
      vi.stubGlobal('navigator', { geolocation: mockGeolocation });

      render(<Home />);
      
      const gpsButton = screen.getByRole('button', { name: /gps/i });
      await userEvent.click(gpsButton);

      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i) as HTMLInputElement;
      
      await waitFor(() => {
        expect(originInput.value).toBe('51.5074,-0.1278');
      });
    });

    it('should show error when geolocation fails', async () => {
      const mockGeolocation = {
        getCurrentPosition: vi.fn((_, error) =>
          error({
            message: 'User denied geolocation',
          })
        ),
      };
      
      vi.stubGlobal('navigator', { geolocation: mockGeolocation });

      render(<Home />);
      
      const gpsButton = screen.getByRole('button', { name: /gps/i });
      await userEvent.click(gpsButton);

      await waitFor(() => {
        expect(screen.getByText(/location error/i)).toBeInTheDocument();
      });
    });

    it('should show error when geolocation is not supported', async () => {
      vi.stubGlobal('navigator', {});

      render(<Home />);
      
      const gpsButton = screen.getByRole('button', { name: /gps/i });
      await userEvent.click(gpsButton);

      await waitFor(() => {
        expect(screen.getByText(/geolocation is not supported/i)).toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    it('should submit form with valid inputs', async () => {
      const mockTransitResponse = {
        durationMinutes: 15,
        distance: '5 km',
        origin: 'Kings Cross Station, London, UK',
        destination: 'Liverpool Street Station, London, UK',
      };

      const mockStoriesResponse = {
        stories: [
          {
            slug: 'test-story',
            title: 'Test Story',
            author: 'Test Author',
            readingTimeMinutes: 15,
            excerpt: 'Test excerpt...',
          },
        ],
        count: 1,
      };

      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockTransitResponse,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockStoriesResponse,
        });

      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      const submitButton = screen.getByRole('button', { name: /find stories/i });

      await userEvent.type(originInput, 'Kings Cross Station, London');
      await userEvent.type(destInput, 'Liverpool Street Station, London');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('15')).toBeInTheDocument();
        expect(screen.getByText('5 km')).toBeInTheDocument();
        expect(screen.getByText('Test Story')).toBeInTheDocument();
      });
    });

    it('should disable submit button while loading', async () => {
      (global.fetch as any).mockImplementation(() => new Promise(() => {}));

      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      const submitButton = screen.getByRole('button', { name: /find stories/i });

      await userEvent.type(originInput, 'Origin');
      await userEvent.type(destInput, 'Destination');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(submitButton).toBeDisabled();
        expect(screen.getByText(/finding your stories/i)).toBeInTheDocument();
      });
    });

    it('should show error when transit API fails', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Invalid location' }),
      });

      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      const submitButton = screen.getByRole('button', { name: /find stories/i });

      await userEvent.type(originInput, 'Invalid');
      await userEvent.type(destInput, 'Invalid');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/invalid location/i)).toBeInTheDocument();
      });
    });

    it('should show message when no stories are found', async () => {
      const mockTransitResponse = {
        durationMinutes: 100,
        distance: '50 km',
        origin: 'Far Location',
        destination: 'Very Far Location',
      };

      const mockStoriesResponse = {
        stories: [],
        count: 0,
      };

      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockTransitResponse,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockStoriesResponse,
        });

      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      const submitButton = screen.getByRole('button', { name: /find stories/i });

      await userEvent.type(originInput, 'Far');
      await userEvent.type(destInput, 'Very Far');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/no stories found/i)).toBeInTheDocument();
      });
    });

    it('should clear previous results on new submission', async () => {
      const mockTransitResponse = {
        durationMinutes: 15,
        distance: '5 km',
        origin: 'Origin',
        destination: 'Destination',
      };

      const mockStoriesResponse = {
        stories: [
          {
            slug: 'story-1',
            title: 'Story 1',
            author: 'Author',
            readingTimeMinutes: 15,
            excerpt: 'Excerpt...',
          },
        ],
        count: 1,
      };

      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockTransitResponse,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockStoriesResponse,
        });

      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      const submitButton = screen.getByRole('button', { name: /find stories/i });

      await userEvent.type(originInput, 'Origin');
      await userEvent.type(destInput, 'Destination');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Story 1')).toBeInTheDocument();
      });

      // Submit again
      (global.fetch as any).mockImplementation(() => new Promise(() => {}));
      
      await userEvent.clear(originInput);
      await userEvent.clear(destInput);
      await userEvent.type(originInput, 'New Origin');
      await userEvent.type(destInput, 'New Destination');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('Story 1')).not.toBeInTheDocument();
      });
    });
  });

  describe('Story Display', () => {
    const setupWithStories = async () => {
      const mockTransitResponse = {
        durationMinutes: 10,
        distance: '3 km',
        origin: 'Origin',
        destination: 'Destination',
      };

      const mockStoriesResponse = {
        stories: [
          {
            slug: 'story-1',
            title: 'Amazing Story',
            author: 'Jane Doe',
            readingTimeMinutes: 10,
            excerpt: 'This is an amazing excerpt...',
          },
          {
            slug: 'story-2',
            title: 'Another Story',
            author: 'John Smith',
            readingTimeMinutes: 12,
            excerpt: 'Another great excerpt...',
          },
        ],
        count: 2,
      };

      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockTransitResponse,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockStoriesResponse,
        });

      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      const submitButton = screen.getByRole('button', { name: /find stories/i });

      await userEvent.type(originInput, 'Origin');
      await userEvent.type(destInput, 'Destination');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Amazing Story')).toBeInTheDocument();
      });
    };

    it('should display story cards with all information', async () => {
      await setupWithStories();

      expect(screen.getByText('Amazing Story')).toBeInTheDocument();
      expect(screen.getByText('by Jane Doe')).toBeInTheDocument();
      expect(screen.getByText('10 min')).toBeInTheDocument();
      expect(screen.getByText(/this is an amazing excerpt/i)).toBeInTheDocument();
    });

    it('should show multiple stories', async () => {
      await setupWithStories();

      expect(screen.getByText('Amazing Story')).toBeInTheDocument();
      expect(screen.getByText('Another Story')).toBeInTheDocument();
    });

    it('should display journey summary', async () => {
      await setupWithStories();

      const heading = screen.getByRole('heading', { name: /your journey/i });
      expect(heading).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('3 km')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
    });
  });

  describe('Story Preview Modal', () => {
    const setupWithStoriesForPreview = async () => {
      const mockTransitResponse = {
        durationMinutes: 10,
        distance: '3 km',
        origin: 'Origin',
        destination: 'Destination',
      };

      const mockStoriesResponse = {
        stories: [
          {
            slug: 'preview-story',
            title: 'Preview Story',
            author: 'Preview Author',
            readingTimeMinutes: 10,
            excerpt: 'Preview excerpt...',
          },
        ],
        count: 1,
      };

      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockTransitResponse,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockStoriesResponse,
        });

      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      const submitButton = screen.getByRole('button', { name: /find stories/i });

      await userEvent.type(originInput, 'Origin');
      await userEvent.type(destInput, 'Destination');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Preview Story')).toBeInTheDocument();
      });
    };

    it('should open preview modal when Preview button is clicked', async () => {
      await setupWithStoriesForPreview();

      const previewButtons = screen.getAllByRole('button', { name: /preview/i });
      await userEvent.click(previewButtons[0]);

      await waitFor(() => {
        const modals = screen.getAllByText('Preview Story');
        expect(modals.length).toBeGreaterThan(1); // One in card, one in modal
      });
    });

    it('should close modal when close button is clicked', async () => {
      await setupWithStoriesForPreview();

      const previewButtons = screen.getAllByRole('button', { name: /preview/i });
      await userEvent.click(previewButtons[0]);

      await waitFor(() => {
        const modals = screen.getAllByText('Preview Story');
        expect(modals.length).toBeGreaterThan(1);
      });

      const closeButton = screen.getByRole('button', { name: /close/i });
      await userEvent.click(closeButton);

      await waitFor(() => {
        const modals = screen.queryAllByText('Preview Story');
        expect(modals.length).toBe(1); // Only in card, not in modal
      });
    });

    it('should close modal when X button is clicked', async () => {
      await setupWithStoriesForPreview();

      const previewButtons = screen.getAllByRole('button', { name: /preview/i });
      await userEvent.click(previewButtons[0]);

      await waitFor(() => {
        const modals = screen.getAllByText('Preview Story');
        expect(modals.length).toBeGreaterThan(1);
      });

      const xButton = screen.getByText('×');
      await userEvent.click(xButton);

      await waitFor(() => {
        const modals = screen.queryAllByText('Preview Story');
        expect(modals.length).toBe(1);
      });
    });
  });

  describe('Download Functionality', () => {
    it('should trigger download when Download button is clicked', async () => {
      const mockTransitResponse = {
        durationMinutes: 10,
        distance: '3 km',
        origin: 'Origin',
        destination: 'Destination',
      };

      const mockStoriesResponse = {
        stories: [
          {
            slug: 'download-story',
            title: 'Download Story',
            author: 'Download Author',
            readingTimeMinutes: 10,
            excerpt: 'Download excerpt...',
          },
        ],
        count: 1,
      };

      const mockStoryContent = '---\ntitle: Download Story\n---\nFull story content';

      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockTransitResponse,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockStoriesResponse,
        })
        .mockResolvedValueOnce({
          ok: true,
          text: async () => mockStoryContent,
        });

      // Mock URL.createObjectURL and related functions
      const mockCreateObjectURL = vi.fn(() => 'blob:mock-url');
      const mockRevokeObjectURL = vi.fn();
      global.URL.createObjectURL = mockCreateObjectURL;
      global.URL.revokeObjectURL = mockRevokeObjectURL;

      // Mock document.createElement to track anchor element creation
      const mockClick = vi.fn();
      const originalCreateElement = document.createElement.bind(document);
      document.createElement = vi.fn((tagName) => {
        const element = originalCreateElement(tagName);
        if (tagName === 'a') {
          element.click = mockClick;
        }
        return element;
      });

      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      const submitButton = screen.getByRole('button', { name: /find stories/i });

      await userEvent.type(originInput, 'Origin');
      await userEvent.type(destInput, 'Destination');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Download Story')).toBeInTheDocument();
      });

      const downloadButtons = screen.getAllByRole('button', { name: /download/i });
      await userEvent.click(downloadButtons[0]);

      await waitFor(() => {
        expect(mockClick).toHaveBeenCalled();
        expect(mockCreateObjectURL).toHaveBeenCalled();
      });

      // Restore
      document.createElement = originalCreateElement;
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      const submitButton = screen.getByRole('button', { name: /find stories/i });

      await userEvent.type(originInput, 'Origin');
      await userEvent.type(destInput, 'Destination');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/network error/i)).toBeInTheDocument();
      });
    });

    it('should handle non-Error exceptions', async () => {
      (global.fetch as any).mockRejectedValueOnce('Unknown error');

      render(<Home />);
      
      const originInput = screen.getByPlaceholderText(/enter origin or use gps/i);
      const destInput = screen.getByPlaceholderText(/enter destination/i);
      const submitButton = screen.getByRole('button', { name: /find stories/i });

      await userEvent.type(originInput, 'Origin');
      await userEvent.type(destInput, 'Destination');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/an error occurred/i)).toBeInTheDocument();
      });
    });
  });
});
