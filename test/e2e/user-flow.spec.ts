import { test, expect } from '@playwright/test';

test.describe('Books for Tube - Complete User Journey', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the home page correctly', async ({ page }) => {
    await expect(page).toHaveTitle(/Books for Tube/);
    await expect(page.getByRole('heading', { name: /Books for Tube/i })).toBeVisible();
    await expect(page.getByPlaceholder(/origin/i)).toBeVisible();
    await expect(page.getByPlaceholder(/destination/i)).toBeVisible();
  });

  test('should calculate transit time and show stories', async ({ page }) => {
    await page.route('**/api/transit', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          duration: 12,
          distance: '8.5 km',
          startAddress: 'London, UK',
          endAddress: 'Oxford, UK',
        }),
      });
    });

    await page.route('**/api/stories*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            slug: 'test-story',
            title: 'Test Story',
            author: 'Test Author',
            readingTimeMinutes: 10,
            content: 'This is a test story content...',
            excerpt: 'This is a test story...',
          },
        ]),
      });
    });

    await page.getByPlaceholder(/origin/i).fill('London');
    await page.getByPlaceholder(/destination/i).fill('Oxford');
    await page.getByRole('button', { name: /find stories/i }).click();
    
    await expect(page.getByText(/calculating/i)).toBeVisible();
    await expect(page.getByText(/calculating/i)).not.toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/your journey/i)).toBeVisible();
    await expect(page.getByText('Test Story')).toBeVisible();
  });
});
