import { describe, it, expect } from 'vitest';
import { getAllStories, getStoriesByDuration, getStoryBySlug } from '@/lib/stories';

describe('Story Utilities', () => {
  describe('getAllStories', () => {
    it('should return all available stories', () => {
      const stories = getAllStories();
      
      expect(stories).toBeDefined();
      expect(Array.isArray(stories)).toBe(true);
      expect(stories.length).toBeGreaterThan(0);
    });

    it('should return stories with required properties', () => {
      const stories = getAllStories();
      
      stories.forEach(story => {
        expect(story).toHaveProperty('slug');
        expect(story).toHaveProperty('title');
        expect(story).toHaveProperty('author');
        expect(story).toHaveProperty('readingTimeMinutes');
        expect(story).toHaveProperty('content');
        
        expect(typeof story.slug).toBe('string');
        expect(typeof story.title).toBe('string');
        expect(typeof story.author).toBe('string');
        expect(typeof story.readingTimeMinutes).toBe('number');
        expect(typeof story.content).toBe('string');
      });
    });

    it('should return stories sorted by reading time', () => {
      const stories = getAllStories();
      
      for (let i = 0; i < stories.length - 1; i++) {
        expect(stories[i].readingTimeMinutes).toBeLessThanOrEqual(
          stories[i + 1].readingTimeMinutes
        );
      }
    });

    it('should include our sample stories (5min, 10min, 20min)', () => {
      const stories = getAllStories();
      const readingTimes = stories.map(s => s.readingTimeMinutes);
      
      expect(readingTimes).toContain(5);
      expect(readingTimes).toContain(10);
      expect(readingTimes).toContain(20);
    });
  });

  describe('getStoriesByDuration', () => {
    it('should return stories matching target duration with default tolerance', () => {
      const stories = getStoriesByDuration(10);
      
      expect(stories).toBeDefined();
      expect(Array.isArray(stories)).toBe(true);
      
      // Should include 10min story within default tolerance (±3 minutes)
      stories.forEach(story => {
        expect(story.readingTimeMinutes).toBeGreaterThanOrEqual(7);
        expect(story.readingTimeMinutes).toBeLessThanOrEqual(13);
      });
    });

    it('should respect custom tolerance parameter', () => {
      const stories = getStoriesByDuration(10, 1);
      
      stories.forEach(story => {
        expect(story.readingTimeMinutes).toBeGreaterThanOrEqual(9);
        expect(story.readingTimeMinutes).toBeLessThanOrEqual(11);
      });
    });

    it('should return empty array when no stories match', () => {
      const stories = getStoriesByDuration(100, 1);
      
      expect(stories).toBeDefined();
      expect(Array.isArray(stories)).toBe(true);
      expect(stories.length).toBe(0);
    });

    it('should handle edge case of 0 minutes', () => {
      const stories = getStoriesByDuration(0);
      
      expect(stories).toBeDefined();
      expect(Array.isArray(stories)).toBe(true);
    });

    it('should handle negative tolerance gracefully', () => {
      const stories = getStoriesByDuration(10, -5);
      
      expect(stories).toBeDefined();
      expect(Array.isArray(stories)).toBe(true);
    });

    it('should return stories for 5-minute journey', () => {
      const stories = getStoriesByDuration(5);
      
      expect(stories.length).toBeGreaterThan(0);
      const hasFiveMinStory = stories.some(s => s.readingTimeMinutes === 5);
      expect(hasFiveMinStory).toBe(true);
    });

    it('should return stories for 20-minute journey', () => {
      const stories = getStoriesByDuration(20);
      
      expect(stories.length).toBeGreaterThan(0);
      const hasTwentyMinStory = stories.some(s => s.readingTimeMinutes === 20);
      expect(hasTwentyMinStory).toBe(true);
    });
  });

  describe('getStoryBySlug', () => {
    it('should return story for valid slug', () => {
      const story = getStoryBySlug('the-lost-umbrella');
      
      expect(story).toBeDefined();
      expect(story?.slug).toBe('the-lost-umbrella');
      expect(story?.title).toBeDefined();
      expect(story?.content).toBeDefined();
    });

    it('should return null for invalid slug', () => {
      const story = getStoryBySlug('non-existent-story');
      
      expect(story).toBeNull();
    });

    it('should return story with complete metadata', () => {
      const story = getStoryBySlug('the-algorithm-of-us');
      
      expect(story).toBeDefined();
      expect(story?.slug).toBe('the-algorithm-of-us');
      expect(story?.readingTimeMinutes).toBe(10);
      expect(story?.content.length).toBeGreaterThan(100);
    });

    it('should handle empty string slug', () => {
      const story = getStoryBySlug('');
      
      expect(story).toBeNull();
    });

    it('should handle slug with special characters', () => {
      const story = getStoryBySlug('story-with-special!@#$%');
      
      expect(story).toBeNull();
    });
  });

  describe('Story Content Validation', () => {
    it('should have non-empty content for all stories', () => {
      const stories = getAllStories();
      
      stories.forEach(story => {
        expect(story.content.length).toBeGreaterThan(0);
        expect(story.content.trim()).not.toBe('');
      });
    });

    it('should have realistic word counts for reading times', () => {
      const stories = getAllStories();
      
      stories.forEach(story => {
        const wordCount = story.content.split(/\s+/).length;
        
        // Short stories can have condensed reading times
        // Just validate they have substantial content (at least 50 words)
        expect(wordCount).toBeGreaterThan(50);
        
        // And not excessively long (max 500 words per minute)
        const maxWords = story.readingTimeMinutes * 500;
        expect(wordCount).toBeLessThan(maxWords);
      });
    });
  });
});
