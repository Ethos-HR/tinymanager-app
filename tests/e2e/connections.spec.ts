import { test, expect } from '@playwright/test';

test.describe('Connections Page', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to login page
    await page.goto('/login.html');
    await page.waitForLoadState('networkidle');
    
    // Login with test user
    await page.fill('#email', 'admin@tinymanager.com');
    await page.fill('#password', 'password123');
    await page.click('#btn-login-local, button[type="submit"]');
    
    // Wait for redirect to dashboard or home
    await page.waitForURL(/\/(dashboard|\/)/, { timeout: 10000 });
  });

  test('should render connections page and create a connection', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/configurations/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Check if page loads correctly - use more specific selector
    await expect(page.locator('h2:has-text("Connections"), h1:has-text("Connections")').first()).toBeVisible({ timeout: 10000 });
    
    // Check if provider grid is visible
    await expect(page.getByText('Add a new connection')).toBeVisible();
    
    // Check if provider cards are rendered
    await expect(page.getByText('Discord')).toBeVisible();
    await expect(page.getByText('Slack')).toBeVisible();
    await expect(page.getByText('GitHub')).toBeVisible();
    await expect(page.getByText('AWS')).toBeVisible();
    
    // Click on "New Connection" button - pode ter vários nomes
    const addButton = page.locator('button:has-text("New Connection"), button:has-text("Add Connection"), #add-connection-btn, button:has-text("Connect")').first();
    await addButton.waitFor({ state: 'visible', timeout: 10000 });
    await addButton.click();
    await page.waitForTimeout(500);
    
    // Check if modal opens
    await expect(page.getByText('Add a new connection')).toBeVisible();
    
    // Fill connection form
    await page.selectOption('#connection-provider', 'slack');
    await page.fill('#connection-name', 'My Slack (dev)');
    await page.fill('#connection-scopes', 'channels:read,chat:write');
    await page.fill('#connection-env', 'dev');
    await page.fill('#connection-config', '{"token":"xoxb-***","signingSecret":"***"}');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Wait for success message
    await expect(page.getByText('Connection created successfully!')).toBeVisible();
    
    // Check if connection appears in table
    await expect(page.getByText('My Slack (dev)')).toBeVisible();
    await expect(page.getByText('slack')).toBeVisible();
    await expect(page.getByText('dev')).toBeVisible();
  });

  test('should filter connections by provider', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/configurations/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Create a test connection first
    const addButton = page.locator('button:has-text("New Connection"), button:has-text("Add Connection"), #add-connection-btn, button:has-text("Connect")').first();
    await addButton.waitFor({ state: 'visible', timeout: 10000 });
    await addButton.click();
    await page.waitForTimeout(500);
    await page.selectOption('#connection-provider', 'github');
    await page.fill('#connection-name', 'My GitHub');
    await page.fill('#connection-scopes', 'repo,read:org');
    await page.click('button[type="submit"]');
    
    // Wait for connection to be created
    await expect(page.getByText('My GitHub')).toBeVisible();
    
    // Filter by provider
    await page.selectOption('#provider-filter', 'github');
    
    // Check if only GitHub connection is visible
    await expect(page.getByText('My GitHub')).toBeVisible();
    
    // Filter by different provider
    await page.selectOption('#provider-filter', 'slack');
    
    // Check if GitHub connection is not visible
    await expect(page.getByText('My GitHub')).not.toBeVisible();
  });

  test('should search connections by name and scopes', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/configurations/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Create test connections
    await page.click('#add-connection-btn');
    await page.selectOption('#connection-provider', 'discord');
    await page.fill('#connection-name', 'Discord Bot');
    await page.fill('#connection-scopes', 'identify,guilds');
    await page.click('button[type="submit"]');
    
    await page.click('#add-connection-btn');
    await page.selectOption('#connection-provider', 'slack');
    await page.fill('#connection-name', 'Slack Integration');
    await page.fill('#connection-scopes', 'channels:read');
    await page.click('button[type="submit"]');
    
    // Search by name
    await page.fill('#connection-search', 'Discord');
    await expect(page.getByText('Discord Bot')).toBeVisible();
    await expect(page.getByText('Slack Integration')).not.toBeVisible();
    
    // Search by scope
    await page.fill('#connection-search', 'channels:read');
    await expect(page.getByText('Slack Integration')).toBeVisible();
    await expect(page.getByText('Discord Bot')).not.toBeVisible();
  });

  test('should test connection', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/configurations/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Create a test connection
    await page.click('#add-connection-btn');
    await page.selectOption('#connection-provider', 'aws');
    await page.fill('#connection-name', 'AWS Production');
    await page.fill('#connection-config', '{"accessKeyId":"***","secretAccessKey":"***"}');
    await page.click('button[type="submit"]');
    
    // Wait for connection to be created
    await expect(page.getByText('AWS Production')).toBeVisible();
    
    // Test connection
    await page.click('button:has-text("Test")');
    
    // Check for success message
    await expect(page.getByText('Connection test successful!')).toBeVisible();
  });

  test('should toggle connection status', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/configurations/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Create a test connection
    await page.click('#add-connection-btn');
    await page.selectOption('#connection-provider', 'datadog');
    await page.fill('#connection-name', 'Datadog Monitoring');
    await page.click('button[type="submit"]');
    
    // Wait for connection to be created
    await expect(page.getByText('Datadog Monitoring')).toBeVisible();
    
    // Disable connection
    await page.click('button:has-text("Disable")');
    await expect(page.getByText('Connection disabled successfully!')).toBeVisible();
    
    // Check if status changed
    await expect(page.getByText('DISABLED')).toBeVisible();
    
    // Enable connection
    await page.click('button:has-text("Enable")');
    await expect(page.getByText('Connection disconnected successfully!')).toBeVisible();
  });

  test('should delete connection', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/configurations/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Create a test connection
    await page.click('#add-connection-btn');
    await page.selectOption('#connection-provider', 'trello');
    await page.fill('#connection-name', 'Trello Board');
    await page.click('button[type="submit"]');
    
    // Wait for connection to be created
    await expect(page.getByText('Trello Board')).toBeVisible();
    
    // Delete connection
    await page.click('button:has-text("Delete")');
    
    // Confirm deletion
    await page.getByRole('button', { name: 'OK' }).click();
    
    // Check for success message
    await expect(page.getByText('Connection deleted successfully!')).toBeVisible();
    
    // Check if connection is removed
    await expect(page.getByText('Trello Board')).not.toBeVisible();
  });

  test('should handle provider gallery search', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/configurations/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Search for providers
    await page.fill('#provider-search', 'Chat');
    
    // Check if only chat providers are visible
    await expect(page.getByText('Discord')).toBeVisible();
    await expect(page.getByText('Slack')).toBeVisible();
    await expect(page.getByText('GitHub')).not.toBeVisible();
    await expect(page.getByText('AWS')).not.toBeVisible();
    
    // Clear search
    await page.fill('#provider-search', '');
    
    // Check if all providers are visible again
    await expect(page.getByText('Discord')).toBeVisible();
    await expect(page.getByText('Slack')).toBeVisible();
    await expect(page.getByText('GitHub')).toBeVisible();
    await expect(page.getByText('AWS')).toBeVisible();
  });

  test('should open modal with pre-selected provider when clicking provider card', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/configurations/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Click on Discord provider card
    await page.click('[data-provider="discord"]');
    
    // Check if modal opens with Discord pre-selected
    await expect(page.getByText('Add a new connection')).toBeVisible();
    await expect(page.locator('#connection-provider')).toHaveValue('discord');
  });

  test('should validate form fields', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/configurations/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Open modal
    await page.click('#add-connection-btn');
    
    // Try to submit without required fields
    await page.click('button[type="submit"]');
    
    // Check if form validation works (browser native validation)
    const providerField = page.locator('#connection-provider');
    await expect(providerField).toHaveAttribute('required');
    
    const nameField = page.locator('#connection-name');
    await expect(nameField).toHaveAttribute('required');
  });

  test('should handle JSON config validation', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/configurations/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Open modal
    await page.click('#add-connection-btn');
    
    // Fill form with invalid JSON
    await page.selectOption('#connection-provider', 'slack');
    await page.fill('#connection-name', 'Test Connection');
    await page.fill('#connection-config', 'invalid json');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Check for error message
    await expect(page.getByText('Invalid JSON in config field')).toBeVisible();
  });
});
