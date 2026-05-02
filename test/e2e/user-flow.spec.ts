import { test, expect } from '@playwright/test';

test.describe('Books for Tube - Complete User Journey', () => {
  test.beforeEach(async ({ page }) => {
    // Block all external requests to ensure test isolation
    await page.route('**/*', async (route) => {
      const url = route.request().url();
      
      // Allow Next.js internal requests
      if (url.includes('localhost:3000') || url.includes('/_next/')) {
        await route.continue();
        return;
      }
      
      // Block any unmocked external requests
      console.log('Blocked external request:', url);
      await route.abort('failed');
    });

    // Mock Google Maps API (in case backend tries to call it)
    await page.route('**/maps.googleapis.com/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          routes: [{
            legs: [{
              duration: { value: 720, text: '12 mins' },
              distance: { value: 8500, text: '8.5 km' },
              start_address: 'London, UK',
              end_address: 'Oxford, UK',
            }]
          }],
          status: 'OK',
        }),
      });
    });

    // Mock story content downloads
    await page.route('**/content/stories/*.md', async (route) => {
      const slug = route.request().url().split('/').pop()?.replace('.md', '');
      await route.fulfill({
        status: 200,
        contentType: 'text/markdown',
        body: `---
title: ${slug}
author: Test Author
readingTimeMinutes: 10
---

This is test content for ${slug}.`,
      });
    });

    await page.goto('/');
  });

  test('should display the home page correctly', async ({ page }) => {
    await expect(page).toHaveTitle(/Books for Tube/);
    await expect(page.getByRole('heading', { name: /Books for Tube/i })).toBeVisible();
    await expect(page.getByPlaceholder(/origin/i)).toBeVisible();
    await expect(page.getByPlaceholder(/destination/i)).toBeVisible();
  });

  test('should calculate transit time and show stories', async ({ page }) => {
    // Mock the Next.js API routes with correct response structure
    await page.route('**/api/transit', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          durationMinutes: 12,
          distance: '8.5 km',
          origin: 'London, UK',
          destination: 'Oxford, UK',
        }),
      });
    });

    await page.route('**/api/stories*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          stories: [
            {
              slug: 'test-story',
              title: 'Test Story',
              author: 'Test Author',
              readingTimeMinutes: 10,
              excerpt: 'This is a test story...',
            },
          ],
          count: 1,
        }),
      });
    });

    // Fill form and submit
    await page.getByPlaceholder(/origin/i).fill('London');
    await page.getByPlaceholder(/destination/i).fill('Oxford');
    await page.getByRole('button', { name: /find stories/i }).click();
    
    // Wait for loading state to appear and disappear
    await expect(page.getByText(/finding your stories/i)).toBeVisible();
    await expect(page.getByText(/finding your stories/i)).not.toBeVisible({ timeout: 10000 });
    
    // Verify results are displayed
    await expect(page.getByText(/your journey/i)).toBeVisible();
    await expect(page.getByText('12')).toBeVisible(); // Duration
    await expect(page.getByText('Test Story')).toBeVisible();
  });

  test('should handle story download', async ({ page }) => {
    // Mock API responses
    await page.route('**/api/transit', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          durationMinutes: 12,
          distance: '8.5 km',
          origin: 'London, UK',
          destination: 'Oxford, UK',
        }),
      });
    });

    await page.route('**/api/stories*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          stories: [
            {
              slug: 'downloadable-story',
              title: 'Downloadable Story',
              author: 'Test Author',
              readingTimeMinutes: 10,
              excerpt: 'A story to download...',
            },
          ],
          count: 1,
        }),
      });
    });

    // Submit form
    await page.getByPlaceholder(/origin/i).fill('London');
    await page.getByPlaceholder(/destination/i).fill('Oxford');
    await page.getByRole('button', { name: /find stories/i }).click();
    
    // Wait for results
    await expect(page.getByText('Downloadable Story')).toBeVisible();
    
    // Set up download listener
    const downloadPromise = page.waitForEvent('download');
    
    // Click download button
    await page.getByRole('button', { name: /download/i }).first().click();
    
    // Verify download starts
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('downloadable-story.md');
  });

  test('should handle API errors gracefully', async ({ page }) => {
    // Mock transit API error
    await page.route('**/api/transit', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Failed to get transit information',
        }),
      });
    });

    await page.getByPlaceholder(/origin/i).fill('London');
    await page.getByPlaceholder(/destination/i).fill('Oxford');
    await page.getByRole('button', { name: /find stories/i }).click();
    
    // Verify error message is displayed
    await expect(page.getByText(/failed to get transit information/i)).toBeVisible();
  });
});
