import { test, expect } from '@playwright/test';

test.describe('Orders', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'customer@example.com');
    await page.fill('[name="password"]', 'customer123');
    await page.click('button:has-text("Sign In")');
    await expect(page).toHaveURL('/menu');
  });

  test('should create an order', async ({ page }) => {
    // Add item to cart
    await page.click('button:has-text("Add to Cart")').first();
    
    // Open cart
    await page.click('[aria-label="Shopping Cart"]');
    
    // Proceed to checkout
    await page.click('button:has-text("Proceed to Checkout")');
    
    await expect(page).toHaveURL('/cart');
    await expect(page.locator('text=Shopping Cart')).toBeVisible();
  });

  test('should view order history', async ({ page }) => {
    await page.goto('/orders');
    
    await expect(page.locator('h1:has-text("My Orders")')).toBeVisible();
  });
});
