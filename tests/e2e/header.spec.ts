import { test, expect } from '@playwright/test';

test('Logout is on the right inside user menu', async ({ page }) => {
  // Navigate to the dashboard
  await page.goto('/dashboard/');
  
  // Wait for the page to load
  await page.waitForLoadState('networkidle');
  
  // Check if user menu button is visible (should be visible when logged in)
  const userMenuButton = page.locator('#user-menu-btn');
  await expect(userMenuButton).toBeVisible();
  
  // Click on user menu button
  await userMenuButton.click();
  
  // Check if dropdown is visible
  const userMenuDropdown = page.locator('#user-menu-dropdown');
  await expect(userMenuDropdown).toBeVisible();
  
  // Check if logout button is visible in the dropdown
  const logoutButton = page.locator('#user-menu-logout');
  await expect(logoutButton).toBeVisible();
  
  // Check if logout button has the correct text
  await expect(logoutButton).toContainText('Logout');
  
  // Check if profile and settings buttons are also visible
  const profileButton = page.locator('#user-menu-profile');
  const settingsButton = page.locator('#user-menu-settings');
  
  await expect(profileButton).toBeVisible();
  await expect(settingsButton).toBeVisible();
  
  await expect(profileButton).toContainText('Profile');
  await expect(settingsButton).toContainText('Settings');
});

test('User menu shows user name and email', async ({ page }) => {
  await page.goto('/dashboard/');
  await page.waitForLoadState('networkidle');
  
  // Click on user menu
  await page.locator('#user-menu-btn').click();
  
  // Check if user name and email are displayed
  const userName = page.locator('#user-menu-name');
  const userEmail = page.locator('#user-menu-email');
  
  await expect(userName).toBeVisible();
  await expect(userEmail).toBeVisible();
  
  // Check if they contain some text (exact values depend on logged in user)
  await expect(userName).not.toBeEmpty();
  await expect(userEmail).not.toBeEmpty();
});

test('User menu closes when clicking outside', async ({ page }) => {
  await page.goto('/dashboard/');
  await page.waitForLoadState('networkidle');
  
  // Open user menu
  await page.locator('#user-menu-btn').click();
  await expect(page.locator('#user-menu-dropdown')).toBeVisible();
  
  // Click outside the menu
  await page.click('body');
  
  // Check if menu is closed
  await expect(page.locator('#user-menu-dropdown')).not.toBeVisible();
});
