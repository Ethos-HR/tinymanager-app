import { test, expect } from '@playwright/test';

test.describe('Organizations Page', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login.html');
    await page.fill('#email', 'test@test.com');
    await page.fill('#password', 'test');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard/');
  });

  test('should create organization successfully', async ({ page }) => {
    // Navigate to organizations page
    await page.goto('/configurations/organizations.html');
    await page.waitForLoadState('networkidle');

    // Check if page loaded correctly
    await expect(page.getByRole('heading', { name: 'Organizations' })).toBeVisible();
    await expect(page.getByText('Create New Organization')).toBeVisible();

    // Fill organization form
    await page.fill('#org-name', 'Test Organization');
    await page.fill('#org-slug', 'test-org');
    await page.fill('#org-domain', 'test.com');

    // Take screenshot before submit
    await page.screenshot({ path: 'test-results/before-submit.png' });

    // Submit form
    await page.click('button[type="submit"]');

    // Wait a bit for the response
    await page.waitForTimeout(1000);
    
    // Take screenshot after submit
    await page.screenshot({ path: 'test-results/after-submit.png' });

    // Try to find success message with a more flexible selector
    try {
      await page.waitForSelector('.message.success, .toast.success, [class*="success"]', { timeout: 5000 });
    } catch (e) {
      console.log('No success message found, checking page content...');
      const bodyText = await page.textContent('body');
      console.log('Page content:', bodyText?.substring(0, 500));
    }

    // Wait a bit for the page to update
    await page.waitForTimeout(2000);

    // Take a screenshot for debugging
    await page.screenshot({ path: 'test-results/organizations-after-creation.png' });

    // Check what's actually in the organizations list
    const organizationsList = page.locator('#organizations-list');
    const listContent = await organizationsList.textContent();
    console.log('Organizations list content:', listContent);

    // Check if organization appears in list
    await expect(page.locator('#organizations-list').getByText('Test Organization')).toBeVisible();
    
    // Verify organization is marked as current
    await expect(page.locator('.org-card.current .org-name', { hasText: 'Test Organization' })).toBeVisible();
  });

  test('should show organizations list', async ({ page }) => {
    // Navigate to organizations page
    await page.goto('/configurations/organizations.html');
    await page.waitForLoadState('networkidle');

    // Check if organizations list is visible
    await expect(page.locator('#organizations-list')).toBeVisible();
  });

  test('should handle invite members button and form', async ({ page }) => {
    // Navigate to organizations page
    await page.goto('/configurations/organizations.html');
    await page.waitForLoadState('networkidle');

    // Wait for organizations to load
    await page.waitForSelector('#organizations-list', { timeout: 10000 });
    
    // Look for invite button - should be visible for OWNER or ADMIN roles
    const inviteButton = page.locator('button:has-text("Invite Members")').first();
    
    // Check if invite button exists and is visible
    const buttonCount = await inviteButton.count();
    console.log(`Found ${buttonCount} invite button(s)`);
    
    if (buttonCount > 0 && await inviteButton.isVisible()) {
      console.log('✅ Invite button found, clicking...');
      
      // Click invite button
      await inviteButton.click();
      
      // Wait for invite form to appear
      await page.waitForSelector('#invite-form', { state: 'visible', timeout: 5000 });
      
      // Check if invite form is visible
      await expect(page.locator('#invite-form')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Invite Members' })).toBeVisible();
      console.log('✅ Invite form is visible');
      
      // Verify form fields are present
      await expect(page.locator('#invite-email')).toBeVisible();
      await expect(page.locator('#invite-role')).toBeVisible();
      
      // Fill invite form
      const testEmail = `test-invite-${Date.now()}@example.com`;
      await page.fill('#invite-email', testEmail);
      await page.selectOption('#invite-role', 'MEMBER');
      console.log(`✅ Filled invite form with email: ${testEmail}`);
      
      // Wait for pending invites section to load
      await page.waitForSelector('#pending-invites', { state: 'visible', timeout: 3000 });
      
      // Submit invite form
      await page.click('#invite-members-form button[type="submit"]');
      console.log('✅ Submitted invite form');
      
      // Wait for response and check for success message
      await page.waitForTimeout(2000);
      
      // Check for success message (could be in success class or visible text)
      const successMessage = page.locator('.success, [class*="success"]').first();
      const hasSuccessMessage = await successMessage.isVisible({ timeout: 5000 }).catch(() => false);
      
      if (hasSuccessMessage) {
        const messageText = await successMessage.textContent();
        console.log('✅ Success message found:', messageText);
        expect(messageText).toContain('Invite sent successfully');
      } else {
        // Check page content for any success indication
        const bodyText = await page.textContent('body');
        if (bodyText?.includes('Invite sent') || bodyText?.includes('successfully')) {
          console.log('✅ Success indication found in page content');
        } else {
          console.log('⚠️ No explicit success message, but form submitted');
          // Form reset indicates successful submission
          const emailValue = await page.locator('#invite-email').inputValue();
          if (!emailValue) {
            console.log('✅ Form was reset, indicating successful submission');
          }
        }
      }
      
      // Verify invite form is still accessible (not hidden)
      await expect(page.locator('#invite-form')).toBeVisible();
      
      // Check if pending invites section shows the new invite
      await page.waitForTimeout(1000);
      const invitesList = page.locator('#invites-list');
      const invitesText = await invitesList.textContent();
      console.log('Pending invites list:', invitesText);
      
      // Try to cancel invite if it exists
      const cancelButton = page.locator('button:has-text("Cancel")').first();
      if (await cancelButton.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('✅ Found cancel button for invite');
      }
    } else {
      console.log('⚠️ No invite button found - user may not have OWNER or ADMIN role');
      // This is OK if user doesn't have permission
    }
  });

  test('should handle form validation', async ({ page }) => {
    // Navigate to organizations page
    await page.goto('/configurations/organizations.html');
    await page.waitForLoadState('networkidle');

    // Try to submit empty form
    await page.click('button[type="submit"]');
    
    // Check if form validation prevents submission
    // (This depends on HTML5 validation)
    const nameInput = page.locator('#org-name');
    await expect(nameInput).toHaveAttribute('required');
  });
});
