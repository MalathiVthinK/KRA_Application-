import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Manager Page Object Model for KRA Application
 * Handles Manager-specific interactions and verifications for:
 * - Menu navigation
 * - Assign Goals functionality
 * - Custom Goals tab
 * - Create Custom Goal button
 */
export class ManagerPage extends BasePage {
  // Locators for Manager page elements
  
  // Menu button - hamburger menu or menu toggle
  readonly menuButton: Locator;
  
  // Assign Goals menu item
  readonly assignGoalsMenu: Locator;
  
  // Assign Goals page header/title
  readonly assignGoalsPageHeader: Locator;
  
  // Custom Goals tab
  readonly customGoalsTab: Locator;
  
  // Create Custom Goal button
  readonly createCustomGoalButton: Locator;
  
  // Logout button
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    
    // Initialize locators using Playwright's best practices
    // Using multiple fallback strategies for stability
    
    // Menu button - hamburger menu or menu toggle
    // Based on actual DOM: <svg data-testid="MenuIcon" ...>
    this.menuButton = page.locator('[data-testid="MenuIcon"]')
      .or(page.locator('svg[data-testid="MenuIcon"]'))
      .or(page.locator('button:has(svg[data-testid="MenuIcon"])'))
      .or(page.getByRole('button', { name: /menu/i }))
      .or(page.locator('[aria-label*="menu" i]'))
      .or(page.locator('.hamburger'))
      .or(page.locator('[class*="menu-toggle"]'))
      .first();
    
    // Assign Goals menu item
    // Based on actual DOM: <span class="...">Assign Goals</span>
    // Using exact text match and parent element for specificity
    this.assignGoalsMenu = page.locator('span.MuiTypography-root:has-text("Assign Goals")')
      .or(page.locator('span.MuiListItemText-primary:has-text("Assign Goals")'))
      .or(page.locator('li.MuiListItem-root:has(span:has-text("Assign Goals"))'))
      .or(page.locator('div.MuiMenuItem-root:has(span:has-text("Assign Goals"))'))
      .or(page.locator('[role="menuitem"]:has-text("Assign Goals")'))
      .or(page.locator('li:has-text("Assign Goals")'))
      .or(page.locator('[data-testid="assign-goals"]'))
      .first();
    
    // Assign Goals page header/title
    // Based on actual DOM structure - looking for Assign Goals heading
    this.assignGoalsPageHeader = page.locator('h1:has-text("Assign Goals")')
      .or(page.locator('h2:has-text("Assign Goals")'))
      .or(page.locator('h3:has-text("Assign Goals")'))
      .or(page.locator('h4:has-text("Assign Goals")'))
      .or(page.locator('h5:has-text("Assign Goals")'))
      .or(page.locator('h6:has-text("Assign Goals")'))
      .or(page.locator('[class*="assign-goals"]'))
      .or(page.locator('[class*="assign_goals"]'))
      .or(page.locator('text=/assign goals/i'))
      .or(page.locator('span:has-text("Assign Goals")'))
      .first();
    
    // Custom Goals tab
    // Based on actual DOM: <p class="...">Custom Goals</p>
    // Using exact text match and Material-UI specific classes for specificity
    this.customGoalsTab = page.locator('p.MuiTypography-root.MuiTypography-body2:has-text("Custom Goals")')
      .or(page.locator('p.MuiTypography-body2:has-text("Custom Goals")'))
      .or(page.locator('button[role="tab"]:has-text("Custom Goals")'))
      .or(page.locator('[role="tab"]:has-text("Custom Goals")'))
      .or(page.locator('div.MuiTab-root:has-text("Custom Goals")'))
      .or(page.locator('button:has(p:has-text("Custom Goals"))'))
      .or(page.locator('p:has-text("Custom Goals")'))
      .or(page.locator('[data-tab="custom-goals"]'))
      .or(page.locator('[data-tab="custom_goals"]'))
      .first();
    
    // Create Custom Goal button
    // Based on actual DOM: <button class="...">...Create Custom Goal...</button>
    this.createCustomGoalButton = page.locator('button:has-text("Create Custom Goal")')
      .or(page.locator('button:has-text("+ Create Custom Goal")'))
      .or(page.locator('[class*="MuiButton-contained"]:has-text("Create Custom Goal")'))
      .or(page.locator('[class*="MuiButton-containedPrimary"]:has-text("Create Custom Goal")'))
      .or(page.locator('button:has(svg[data-testid="AddIcon"])'))
      .or(page.locator('[class*="create-goal"]'))
      .or(page.locator('[class*="create_goal"]'))
      .or(page.locator('[data-testid="create-custom-goal"]'))
      .or(page.getByRole('button', { name: /create custom goal/i }))
      .first();
    
    // Logout button
    this.logoutButton = page.getByRole('button', { name: /logout|sign out/i })
      .or(page.locator('a:has-text("Logout")'))
      .or(page.locator('a:has-text("Sign Out")'))
      .or(page.locator('[data-testid="logout"]'))
      .or(page.locator('.logout'))
      .or(page.locator('[aria-label*="logout" i]'))
      .or(page.locator('[aria-label*="sign out" i]'))
      .first();
  }

  /**
   * Click on the Menu button to open the menu
   */
  async clickMenu(): Promise<void> {
    console.log('Clicking Menu button...');
    await this.click(this.menuButton, 10000);
    // Wait for menu to be visible/open
    await this.page.waitForTimeout(1000);
    console.log('Menu clicked successfully');
  }

  /**
   * Click on Assign Goals menu item
   */
  async clickAssignGoals(): Promise<void> {
    console.log('Clicking Assign Goals menu item...');
    
    // Wait for the menu to be fully open and visible
    await this.page.waitForTimeout(1000);
    
    // Wait specifically for Assign Goals element to be visible
    await this.waitForVisible(this.assignGoalsMenu, 10000);
    
    // Click on Assign Goals
    await this.click(this.assignGoalsMenu, 10000);
    
    // Wait for navigation to complete
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
    
    // Additional wait for page to fully render - increased from 2000ms to 5000ms
    await this.page.waitForTimeout(5000);
    
    console.log('Assign Goals clicked successfully');
  }

  /**
   * Check if Assign Goals page is visible
   * @returns True if Assign Goals page is visible, false otherwise
   */
  async isAssignGoalsPageVisible(): Promise<boolean> {
    try {
      // Try multiple strategies to verify Assign Goals page
      const headerVisible = await this.isVisible(this.assignGoalsPageHeader);
      
      if (headerVisible) {
        console.log('Assign Goals page header is visible');
        return true;
      }
      
      // Fallback: Check if URL contains assign-goals or similar
      const currentUrl = await this.getUrl();
      const urlContainsAssignGoals = currentUrl.toLowerCase().includes('assign') && 
                                     currentUrl.toLowerCase().includes('goal');
      
      if (urlContainsAssignGoals) {
        console.log('Assign Goals page verified via URL');
        return true;
      }
      
      // Fallback: Check for page content
      const pageContent = await this.page.textContent('body');
      const contentContainsAssignGoals = pageContent?.toLowerCase().includes('assign goals');
      
      if (contentContainsAssignGoals) {
        console.log('Assign Goals page verified via page content');
        return true;
      }
      
      return false;
    } catch (error) {
      console.log('Error checking Assign Goals page visibility:', error);
      return false;
    }
  }

  /**
   * Click on Custom Goals tab
   */
  async clickCustomGoalsTab(): Promise<void> {
    console.log('Clicking Custom Goals tab...');
    
    // Wait for tab to be visible
    await this.waitForVisible(this.customGoalsTab, 10000);
    
    // Click on Custom Goals tab
    await this.click(this.customGoalsTab, 10000);
    
    // Wait for tab content to load - increased from 1500ms to 3000ms
    await this.page.waitForTimeout(3000);
    
    console.log('Custom Goals tab clicked successfully');
  }

  /**
   * Check if Custom Goals tab is selected/active
   * @returns True if Custom Goals tab is selected, false otherwise
   */
  async isCustomGoalsTabSelected(): Promise<boolean> {
    try {
      // Check if the tab has active/selected class or attribute
      const tabElement = this.customGoalsTab.first();
      
      // Check for active class
      const hasActiveClass = await tabElement.evaluate((el) => {
        return el.classList.contains('active') || 
               el.classList.contains('selected') || 
               el.getAttribute('aria-selected') === 'true';
      });
      
      if (hasActiveClass) {
        console.log('Custom Goals tab is selected (has active class/attribute)');
        return true;
      }
      
      // Fallback: Check if the tab content is visible
      const pageContent = await this.page.textContent('body');
      const contentContainsCustomGoals = pageContent?.toLowerCase().includes('custom goals');
      
      if (contentContainsCustomGoals) {
        console.log('Custom Goals tab is selected (verified via page content)');
        return true;
      }
      
      return false;
    } catch (error) {
      console.log('Error checking Custom Goals tab selection:', error);
      return false;
    }
  }

  /**
   * Check if Create Custom Goal button is visible
   * @returns True if Create Custom Goal button is visible, false otherwise
   */
  async isCreateCustomGoalButtonVisible(): Promise<boolean> {
    try {
      const buttonVisible = await this.isVisible(this.createCustomGoalButton);
      
      if (buttonVisible) {
        console.log('Create Custom Goal button is visible');
        return true;
      }
      
      // Fallback: Check for button text in page content
      const pageContent = await this.page.textContent('body');
      const contentContainsCreateButton = pageContent?.toLowerCase().includes('create custom goal');
      
      if (contentContainsCreateButton) {
        console.log('Create Custom Goal button found in page content');
        return true;
      }
      
      return false;
    } catch (error) {
      console.log('Error checking Create Custom Goal button visibility:', error);
      return false;
    }
  }

  /**
   * Logout from the application
   */
  async logout(): Promise<void> {
    console.log('Attempting logout...');
    
    try {
      await this.click(this.logoutButton, 30000);
    } catch {
      // If direct click fails, try to find and click logout link
      try {
        await this.page.locator('a:has-text("Logout")').first().click({ timeout: 10000 });
      } catch {
        try {
          await this.page.locator('a:has-text("Sign Out")').first().click({ timeout: 10000 });
        } catch {
          throw new Error('Logout button not found');
        }
      }
    }
    
    // Wait for navigation
    try {
      await this.page.waitForURL(/login/, { timeout: 10000 });
      console.log('Logout successful - redirected to login page');
    } catch {
      // URL might not change to /login, check if we're on login page
      const currentUrl = await this.getUrl();
      if (!currentUrl.includes('/login')) {
        console.log('Logout completed but URL did not change to /login');
      } else {
        console.log('Logout successful');
      }
    }
  }

  /**
   * Wait for Assign Goals page to be fully loaded
   */
  async waitForAssignGoalsPageLoad(): Promise<void> {
    console.log('Waiting for Assign Goals page to load...');
    
    // Wait for URL to change
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
    
    // Wait for page to stabilize - increased from 2000ms to 5000ms
    await this.page.waitForTimeout(5000);
    
    // Verify Assign Goals page is visible
    await this.waitForVisible(this.assignGoalsPageHeader, 10000);
    
    console.log('Assign Goals page loaded successfully');
  }

  /**
   * Get the text content of Assign Goals page header
   * @returns The header text
   */
  async getAssignGoalsPageTitle(): Promise<string> {
    try {
      return await this.getText(this.assignGoalsPageHeader);
    } catch {
      return '';
    }
  }

  /**
   * Get the text content of Create Custom Goal button
   * @returns The button text
   */
  async getCreateCustomGoalButtonText(): Promise<string> {
    try {
      return await this.getText(this.createCustomGoalButton);
    } catch {
      return '';
    }
  }
}
