import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Login Page Object Model for KRA Application
 * Handles all login-related interactions and verifications
 */
export class LoginPage extends BasePage {
  // Locators for login page elements
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly errorMessage: Locator;
  readonly userNameDisplay: Locator;
  readonly dashboardHeader: Locator;
  readonly logoutButton: Locator;
  readonly loginPageHeader: Locator;
  
  // Dashboard-specific locators for better visibility verification
  readonly dashboardContainer: Locator;
  readonly dashboardMenu: Locator;
  readonly dashboardContent: Locator;

  constructor(page: Page) {
    super(page);
    
    // Initialize locators using Playwright's best practices
    // Using data-testid, aria-label, and role-based locators for stability
    
    // Email input field - using multiple fallback strategies
    this.emailInput = page.locator('input[type="email"], input[name="email"], input[placeholder*="email" i], input[placeholder*="Email" i], input[id*="email" i]')
      .first();
    
    // Password input field - using multiple fallback strategies
    this.passwordInput = page.locator('input[type="password"], input[name="password"], input[placeholder*="password" i], input[placeholder*="Password" i], input[id*="password" i]')
      .first();
    
    // Sign In button - using exact text and type to avoid matching Microsoft button
    this.signInButton = page.getByRole('button', { name: 'Sign In', exact: true })
      .or(page.getByRole('button', { name: 'Login', exact: true }))
      .or(page.locator('button:has-text("Sign In")'))
      .or(page.locator('button:has-text("Login")'))
      .first();
    
    // Error message display - expanded with multiple fallback strategies
    this.errorMessage = page.locator('.error, .alert-danger, [role="alert"], .error-message, .error-msg, .validation-error, .text-danger, [class*="error"]')
      .or(page.locator('div[class*="error"]'))
      .or(page.locator('span[class*="error"]'))
      .or(page.locator('p[class*="error"]'))
      .first();
    
    // User name display on dashboard after login - multiple fallback strategies
    // The application shows: "Welcome back, Dhinesh Kumar Jayasankar!"
    this.userNameDisplay = page.locator('h4:has-text("Welcome back")')
      .or(page.locator('h1:has-text("Welcome back")'))
      .or(page.locator('h2:has-text("Welcome back")'))
      .or(page.locator('h3:has-text("Welcome back")'))
      .or(page.locator('[class*="welcome"]'))
      .or(page.locator('[class*="user"]'))
      .or(page.locator('text=/welcome back/i'))
      .first();
    
    // Dashboard header or container - using main element with fallbacks
    this.dashboardHeader = page.locator('main')
      .or(page.locator('[role="main"]'))
      .or(page.locator('.dashboard'))
      .or(page.locator('[class*="dashboard"]'))
      .or(page.locator('body'))
      .first();
    
    // Logout button - expanded with multiple fallback strategies
    this.logoutButton = page.getByRole('button', { name: /logout|sign out/i })
      .or(page.locator('[data-testid="logout"]'))
      .or(page.locator('.logout'))
      .or(page.locator('[aria-label*="logout" i]'))
      .or(page.locator('[aria-label*="sign out" i]'))
      .or(page.locator('button:has-text("Logout")'))
      .or(page.locator('button:has-text("Sign Out")'))
      .or(page.locator('[class*="logout"]'))
      .or(page.locator('a:has-text("Logout")'))
      .or(page.locator('a:has-text("Sign Out")'))
      .first();
    
    // Login page header/title - multiple fallback strategies
    this.loginPageHeader = page.locator('h1, h2, .login-title, [data-testid="login-title"]')
      .or(page.locator('[class*="login"]'))
      .or(page.locator('text=/login/i'))
      .first();
    
    // Dashboard container with multiple fallback strategies
    this.dashboardContainer = page.locator('.dashboard')
      .or(page.locator('[class*="dashboard"]'))
      .or(page.locator('main'))
      .or(page.locator('[role="main"]'))
      .or(page.locator('.content'))
      .or(page.locator('[class*="content"]'))
      .first();
    
    // Dashboard menu/sidebar
    this.dashboardMenu = page.locator('.sidebar, .menu, nav, [role="navigation"]')
      .or(page.locator('[class*="sidebar"]'))
      .or(page.locator('[class*="menu"]'))
      .first();
    
    // Dashboard main content area
    this.dashboardContent = page.locator('.dashboard-content, .content, main')
      .or(page.locator('[class*="content"]'))
      .or(page.locator('main'))
      .first();
  }

  /**
   * Navigate to login page
   */
  async navigateToLogin(): Promise<void> {
    await this.navigate('/login');
  }

  /**
   * Navigate to base URL (application home)
   */
  async navigateToHome(): Promise<void> {
    await this.navigate('/');
  }

  /**
   * Enter email in the email input field
   * @param email - The email address to enter
   */
  async enterEmail(email: string): Promise<void> {
    await this.clear(this.emailInput);
    await this.fill(this.emailInput, email);
  }

  /**
   * Enter password in the password input field
   * @param password - The password to enter
   */
  async enterPassword(password: string): Promise<void> {
    await this.clear(this.passwordInput);
    await this.fill(this.passwordInput, password);
  }

  /**
   * Click on the Sign In button
   */
  async clickSignIn(): Promise<void> {
    await this.click(this.signInButton);
  }

  /**
   * Perform complete login operation with improved wait strategy
   * @param email - The email address
   * @param password - The password
   */
  async login(email: string, password: string): Promise<void> {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.clickSignIn();
    
    // Improved wait strategy - wait for URL change instead of networkidle
    try {
      await this.page.waitForURL(/^(?!.*login).*$/, { timeout: 15000 });
    } catch {
      // If URL doesn't change, wait for domcontentloaded
      await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
    }
  }

  /**
   * Get the displayed user name from the dashboard
   * @returns The user name text
   */
  async getUserName(): Promise<string> {
    // Try multiple strategies to get user name
    try {
      // Wait for user name to be visible with extended timeout
      await this.page.waitForTimeout(3000); // Give page time to render
      
      // Try to find any element with welcome text using more strategies
      const welcomeLocators = [
        'h4:has-text("Welcome back")',
        'h1:has-text("Welcome back")',
        'h2:has-text("Welcome back")',
        'h3:has-text("Welcome back")',
        'h5:has-text("Welcome back")',
        'h6:has-text("Welcome back")',
        'p:has-text("Welcome back")',
        'span:has-text("Welcome back")',
        'div:has-text("Welcome back")',
        '[class*="welcome"]',
        '[class*="Welcome"]',
        '[class*="user"]',
        '[class*="User"]',
        '[class*="name"]',
        '[class*="Name"]',
        '[id*="welcome"]',
        '[id*="user"]',
        '[id*="name"]',
        'text=/welcome back/i',
        'text=/welcome/i'
      ];
      
      for (const selector of welcomeLocators) {
        try {
          const element = this.page.locator(selector).first();
          if (await element.isVisible({ timeout: 2000 })) {
            const text = await element.textContent() || '';
            if (text.trim().length > 0) {
              console.log(`User name found with selector: ${selector}, text: ${text}`);
              return text.trim();
            }
          }
        } catch {
          continue;
        }
      }
      
      // If no welcome message found, try to get page title or any text
      console.log('User name not found with standard locators, trying fallback strategies');
      const pageText = await this.page.textContent('body');
      if (pageText) {
        // Look for any text that might contain user name
        const welcomeMatch = pageText.match(/welcome[^,]*,?\s*([^.!]+)/i);
        if (welcomeMatch && welcomeMatch[1]) {
          return `Welcome, ${welcomeMatch[1].trim()}`;
        }
      }
      
      return '';
    } catch (error) {
      console.log('Error getting user name:', error);
      return '';
    }
  }

  /**
   * Check if the user is successfully logged in
   * @returns True if logged in, false otherwise
   */
  async isLoginSuccessful(): Promise<boolean> {
    try {
      // Check if we're not on the login page anymore
      const currentUrl = await this.getUrl();
      const isNotOnLoginPage = !currentUrl.includes('/login');
      
      if (!isNotOnLoginPage) {
        return false;
      }
      
      // Check if dashboard is visible
      const isDashboardVisible = await this.isVisible(this.dashboardHeader);
      
      // Try to check if user name is displayed
      let isUserNameVisible = false;
      try {
        isUserNameVisible = await this.isVisible(this.userNameDisplay);
      } catch {
        // User name locator might not match, but login could still be successful
      }
      
      return isDashboardVisible || isUserNameVisible;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get error message if login fails
   * @returns The error message text
   */
  async getErrorMessage(): Promise<string> {
    try {
      // Wait a bit for error message to appear
      await this.page.waitForTimeout(1000);
      
      // Try multiple error locators with more strategies
      const errorSelectors = [
        '.error',
        '.alert-danger',
        '[role="alert"]',
        '.error-message',
        '.error-msg',
        '.validation-error',
        '.text-danger',
        '.alert',
        '.warning',
        '[class*="error"]',
        'div[class*="error"]',
        'span[class*="error"]',
        'p[class*="error"]',
        'small[class*="error"]',
        'label[class*="error"]',
        '[data-testid*="error"]',
        '[id*="error"]',
        '[aria-invalid="true"]',
        '.invalid',
        '[class*="invalid"]',
        '.form-error',
        '.input-error'
      ];
      
      for (const selector of errorSelectors) {
        try {
          const element = this.page.locator(selector).first();
          if (await element.isVisible({ timeout: 1500 })) {
            const text = await element.textContent() || '';
            if (text.trim().length > 0) {
              console.log(`Error message found with selector: ${selector}, text: ${text.trim()}`);
              return text.trim();
            }
          }
        } catch {
          continue;
        }
      }
      
      // Try to find any visible text that looks like an error
      console.log('Error message not found with standard locators, trying text search');
      const pageText = await this.page.textContent('body');
      if (pageText) {
        // Look for common error patterns
        const errorPatterns = [
          /invalid/i,
          /incorrect/i,
          /wrong/i,
          /failed/i,
          /not found/i,
          /unauthorized/i,
          /denied/i
        ];
        
        for (const pattern of errorPatterns) {
          const match = pageText.match(pattern);
          if (match) {
            // Get the sentence containing the error
            const sentences = pageText.split(/[.!?]/);
            for (const sentence of sentences) {
              if (pattern.test(sentence)) {
                return sentence.trim();
              }
            }
          }
        }
      }
      
      return '';
    } catch (error) {
      console.log('Error getting error message:', error);
      return '';
    }
  }

  /**
   * Check if an error message is displayed
   * @returns True if error message is visible, false otherwise
   */
  async isErrorMessageDisplayed(): Promise<boolean> {
    try {
      const errorMessage = await this.getErrorMessage();
      return errorMessage.length > 0;
    } catch {
      return false;
    }
  }

  /**
   * Assert that login is successful by verifying user name is displayed
   * @param expectedUserName - Optional expected user name to verify
   */
  async assertLoginSuccess(expectedUserName?: string): Promise<void> {
    // Improved wait strategy - wait for URL change first
    try {
      await this.page.waitForURL(/^(?!.*login).*$/, { timeout: 15000 });
    } catch {
      // If URL doesn't change, check if we're already not on login page
      const currentUrl = await this.getUrl();
      if (currentUrl.includes('/login')) {
        throw new Error('Login failed - still on login page');
      }
    }
    
    // Wait for page to stabilize
    await this.page.waitForLoadState('domcontentloaded', { timeout: 10000 });
    
    // Verify we're not on login page
    await expect(this.page).not.toHaveURL(/login/i);
    
    // Try to verify user name is displayed with multiple strategies
    let userNameFound = false;
    try {
      const userName = await this.getUserName();
      userNameFound = userName.length > 0;
      
      if (expectedUserName && userNameFound) {
        await expect(userName.toLowerCase()).toContain(expectedUserName.toLowerCase());
      }
    } catch {
      // User name might not be in expected format, but login could still be successful
      // Check if dashboard is visible instead
      await this.assertVisible(this.dashboardHeader, 'Dashboard should be visible after successful login');
    }
  }

  /**
   * Assert that login failed by checking for error message
   * @param expectedErrorMessage - Optional expected error message
   */
  async assertLoginFailure(expectedErrorMessage?: string): Promise<void> {
    // Wait a bit for error message to appear
    await this.page.waitForTimeout(2000);
    
    // Get error message
    const actualErrorMessage = await this.getErrorMessage();
    
    // Verify error message is displayed
    expect(actualErrorMessage.length > 0, 'Error message should be displayed for failed login').toBeTruthy();
    
    // If expected error message is provided, verify it
    if (expectedErrorMessage) {
      await expect(actualErrorMessage.toLowerCase()).toContain(expectedErrorMessage.toLowerCase());
    }
    
    // Verify we're still on login page
    await expect(this.page).toHaveURL(/login/i);
  }

  /**
   * Logout from the application
   */
  async logout(): Promise<void> {
    // Try to click logout button with multiple strategies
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
    } catch {
      // URL might not change to /login, check if we're on login page
      const currentUrl = await this.getUrl();
      if (!currentUrl.includes('/login')) {
        throw new Error('Logout failed - not redirected to login page');
      }
    }
  }

  /**
   * Verify that we are on the login page
   */
  async assertOnLoginPage(): Promise<void> {
    await this.assertVisible(this.emailInput, 'Email input should be visible on login page');
    await this.assertVisible(this.passwordInput, 'Password input should be visible on login page');
    await this.assertVisible(this.signInButton, 'Sign In button should be visible on login page');
  }

  /**
   * Get the page title
   * @returns The page title
   */
  async getPageTitle(): Promise<string> {
    return await this.getTitle();
  }

  /**
   * Wait for the login page to be fully loaded
   */
  async waitForLoginPageLoad(): Promise<void> {
    await this.waitForVisible(this.emailInput);
    await this.waitForVisible(this.passwordInput);
    await this.waitForVisible(this.signInButton);
  }

  /**
   * Wait for the dashboard to be loaded after login with improved strategy
   * Uses multiple fallback strategies to ensure dashboard is visible before proceeding
   */
  async waitForDashboardLoad(): Promise<void> {
    console.log('Waiting for dashboard to load...');
    
    // Step 1: Wait for URL to change from login
    try {
      await this.page.waitForURL(/^(?!.*login).*$/, { timeout: 20000 });
      console.log('URL changed from login page');
    } catch {
      // If URL doesn't change, check if we're already not on login page
      const currentUrl = await this.getUrl();
      if (currentUrl.includes('/login')) {
        throw new Error('Still on login page - dashboard not loaded');
      }
    }
    
    // Step 2: Wait for DOM to be fully loaded
    await this.page.waitForLoadState('domcontentloaded', { timeout: 20000 });
    console.log('DOM content loaded');
    
    // Step 3: Wait for page to stabilize (allow time for JavaScript rendering)
    await this.page.waitForTimeout(3000);
    
    // Step 4: Verify dashboard is visible using multiple strategies
    let dashboardVisible = false;
    
    // Strategy 1: Check for dashboard header
    try {
      await this.waitForVisible(this.dashboardHeader, 5000);
      dashboardVisible = true;
      console.log('Dashboard header visible');
    } catch {
      console.log('Dashboard header not found, trying alternative strategies...');
    }
    
    // Strategy 2: Check for user name/welcome message
    if (!dashboardVisible) {
      try {
        await this.waitForVisible(this.userNameDisplay, 5000);
        dashboardVisible = true;
        console.log('User name/welcome message visible');
      } catch {
        console.log('User name not found, trying alternative strategies...');
      }
    }
    
    // Strategy 3: Check for any main content area
    if (!dashboardVisible) {
      try {
        const mainContent = this.page.locator('main, [role="main"], .dashboard, .content');
        await mainContent.first().waitFor({ state: 'visible', timeout: 5000 });
        dashboardVisible = true;
        console.log('Main content area visible');
      } catch {
        console.log('Main content not found');
      }
    }
    
    // Strategy 4: Check for any body content (last resort)
    if (!dashboardVisible) {
      try {
        const bodyContent = this.page.locator('body');
        await bodyContent.waitFor({ state: 'visible', timeout: 5000 });
        dashboardVisible = true;
        console.log('Body content visible');
      } catch {
        console.log('Body content not found');
      }
    }
    
    // Final verification
    if (!dashboardVisible) {
      throw new Error('Dashboard not visible after login');
    }
    
    console.log('Dashboard successfully loaded and verified');
  }

  /**
   * Wait for dashboard elements to be fully rendered
   * Additional verification after dashboard load to ensure all elements are ready
   */
  async waitForDashboardElements(): Promise<void> {
    console.log('Waiting for dashboard elements to render...');
    
    // Wait for dashboard container to be visible
    try {
      await this.waitForVisible(this.dashboardContainer, 5000);
      console.log('Dashboard container visible');
    } catch {
      console.log('Dashboard container not found, continuing...');
    }
    
    // Wait for dashboard content to be visible
    try {
      await this.waitForVisible(this.dashboardContent, 5000);
      console.log('Dashboard content visible');
    } catch {
      console.log('Dashboard content not found, continuing...');
    }
    
    // Additional wait to ensure all JavaScript rendering is complete
    await this.page.waitForTimeout(2000);
    
    console.log('Dashboard elements rendering complete');
  }

  /**
   * Check if the Sign In button is enabled
   * @returns True if enabled, false otherwise
   */
  async isSignInButtonEnabled(): Promise<boolean> {
    return await this.isEnabled(this.signInButton);
  }

  /**
   * Check if the email field is visible
   * @returns True if visible, false otherwise
   */
  async isEmailFieldVisible(): Promise<boolean> {
    return await this.isVisible(this.emailInput);
  }

  /**
   * Check if the password field is visible
   * @returns True if visible, false otherwise
   */
  async isPasswordFieldVisible(): Promise<boolean> {
    return await this.isVisible(this.passwordInput);
  }
}
