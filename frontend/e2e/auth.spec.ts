import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should register a new user', async ({ page }) => {
    await page.goto('/login');
    await page.click('text=Register');
    
    await page.fill('[name="fullName"]', 'Test User');
    await page.fill('[name="email"]', `test${Date.now()}@example.com`);
    await page.fill('[name="password"]', 'password123');
    
    await page.click('button:has-text("Create Account")');
    
    await expect(page).toHaveURL('/menu');
  });

  test('should login existing user', async ({ page }) => {
    await page.goto('/login');
    
    await page.fill('[name="email"]', 'customer@example.com');
    await page.fill('[name="password"]', 'customer123');
    
    await page.click('button:has-text("Sign In")');
    
    await expect(page).toHaveURL('/menu');
  });

  test('should show error on invalid credentials', async ({ page }) => {
    await page.goto('/login');
    
    await page.fill('[name="email"]', 'wrong@example.com');
    await page.fill('[name="password"]', 'wrongpassword');
    
    await page.click('button:has-text("Sign In")');
    
    await expect(page.locator('text=Invalid credentials')).toBeVisible();
  });
});
