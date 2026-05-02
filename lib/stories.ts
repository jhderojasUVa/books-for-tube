import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface Story {
  slug: string;
  title: string;
  author: string;
  readingTimeMinutes: number;
  content: string;
  excerpt: string;
}

const storiesDirectory = path.join(process.cwd(), 'content/stories');

export function getAllStories(): Story[] {
  const fileNames = fs.readdirSync(storiesDirectory);
  
  const stories = fileNames
    .filter((fileName) => fileName.endsWith('.md'))
    .map((fileName) => {
      const slug = fileName.replace(/\.md$/, '');
      const fullPath = path.join(storiesDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, 'utf8');
      
      const { data, content } = matter(fileContents);
      
      const excerpt = content
        .split('\n')
        .filter((line) => line.trim() && !line.startsWith('#'))
        .slice(0, 3)
        .join(' ')
        .substring(0, 200) + '...';
      
      return {
        slug,
        title: data.title || 'Untitled',
        author: data.author || 'Unknown',
        readingTimeMinutes: data.readingTimeMinutes || 5,
        content,
        excerpt,
      };
    });
  
  return stories.sort((a, b) => a.readingTimeMinutes - b.readingTimeMinutes);
}

export function getStoriesByDuration(
  targetMinutes: number,
  tolerance: number = 3
): Story[] {
  const allStories = getAllStories();
  
  const minTime = targetMinutes - tolerance;
  const maxTime = targetMinutes + tolerance;
  
  return allStories.filter(
    (story) =>
      story.readingTimeMinutes >= minTime &&
      story.readingTimeMinutes <= maxTime
  );
}

export function getStoryBySlug(slug: string): Story | null {
  try {
    const fullPath = path.join(storiesDirectory, `${slug}.md`);
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    
    const { data, content } = matter(fileContents);
    
    const excerpt = content
      .split('\n')
      .filter((line) => line.trim() && !line.startsWith('#'))
      .slice(0, 3)
      .join(' ')
      .substring(0, 200) + '...';
    
    return {
      slug,
      title: data.title || 'Untitled',
      author: data.author || 'Unknown',
      readingTimeMinutes: data.readingTimeMinutes || 5,
      content,
      excerpt,
    };
  } catch {
    return null;
  }
}
