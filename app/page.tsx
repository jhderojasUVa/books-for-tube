'use client';

import { useState } from 'react';

interface Story {
  slug: string;
  title: string;
  author: string;
  readingTimeMinutes: number;
  excerpt: string;
}

interface TransitResult {
  durationMinutes: number;
  distance: string;
  origin: string;
  destination: string;
}

export default function Home() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [transitResult, setTransitResult] = useState<TransitResult | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);

  const handleUseCurrentLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setOrigin(`${latitude},${longitude}`);
        },
        (error) => {
          setError(`Location error: ${error.message}`);
        }
      );
    } else {
      setError('Geolocation is not supported by your browser');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTransitResult(null);
    setStories([]);

    try {
      const response = await fetch('/api/transit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ origin, destination }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get transit information');
      }

      setTransitResult(data);

      const storiesResponse = await fetch(
        `/api/stories?duration=${data.durationMinutes}&tolerance=5`
      );
      const storiesData = await storiesResponse.json();

      if (storiesResponse.ok) {
        setStories(storiesData.stories);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (story: Story) => {
    fetch(`/content/stories/${story.slug}.md`)
      .then((res) => res.text())
      .then((content) => {
        const blob = new Blob([content], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${story.slug}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-indigo-900 mb-4">
            Books for Tube
          </h1>
          <p className="text-xl text-gray-700">
            Find the perfect read for your journey
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Enter origin or use GPS"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  className="px-6 py-3 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors font-medium"
                >
                  📍 GPS
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Enter destination"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Finding your stories...' : 'Find Stories'}
            </button>
          </form>
        </div>

        {transitResult && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Your Journey
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-indigo-50 rounded-lg">
                <div className="text-3xl font-bold text-indigo-600">
                  {transitResult.durationMinutes}
                </div>
                <div className="text-sm text-gray-600">minutes</div>
              </div>
              <div className="p-4 bg-indigo-50 rounded-lg">
                <div className="text-3xl font-bold text-indigo-600">
                  {transitResult.distance}
                </div>
                <div className="text-sm text-gray-600">distance</div>
              </div>
              <div className="p-4 bg-indigo-50 rounded-lg">
                <div className="text-3xl font-bold text-indigo-600">
                  {stories.length}
                </div>
                <div className="text-sm text-gray-600">stories found</div>
              </div>
            </div>
          </div>
        )}

        {stories.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Recommended Stories
            </h2>
            <div className="space-y-4">
              {stories.map((story) => (
                <div
                  key={story.slug}
                  className="p-6 border border-gray-200 rounded-lg hover:border-indigo-300 hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {story.title}
                    </h3>
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                      {story.readingTimeMinutes} min
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    by {story.author}
                  </p>
                  <p className="text-gray-700 mb-4">{story.excerpt}</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setSelectedStory(story)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                    >
                      Preview
                    </button>
                    <button
                      onClick={() => handleDownload(story)}
                      className="px-4 py-2 border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors font-medium"
                    >
                      ⬇️ Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {stories.length === 0 && transitResult && !loading && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <p className="text-gray-600 text-lg">
              No stories found for a {transitResult.durationMinutes}-minute journey.
              <br />
              Try a different route or check back later for more content!
            </p>
          </div>
        )}

        {selectedStory && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    {selectedStory.title}
                  </h3>
                  <p className="text-gray-600">by {selectedStory.author}</p>
                </div>
                <button
                  onClick={() => setSelectedStory(null)}
                  className="text-gray-400 hover:text-gray-600 text-3xl leading-none"
                >
                  ×
                </button>
              </div>
              <div className="prose max-w-none">
                <p>{selectedStory.excerpt}</p>
                <p className="text-sm text-gray-500 mt-4">
                  Download the full story to read the complete version.
                </p>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => handleDownload(selectedStory)}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  ⬇️ Download Full Story
                </button>
                <button
                  onClick={() => setSelectedStory(null)}
                  className="px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="text-center py-8 text-gray-600">
        <p>Books for Tube - Making every journey a story</p>
      </footer>
    </div>
  );
}
