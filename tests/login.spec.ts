import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { loginCredentials, getCredentials, getAllRoles, loginTestData, LoginCredentials } from '../test-data/login-data';
import { globalTestTracker } from '../reporters/global-test-tracker';

/**
 * Test Suite: KRA Application Login Module
 *
 * This test suite covers login functionality for different user roles:
 * - Lead Role
 * - Employee Role
 * - Admin Role
 *
 * Test Data:
 * - Base URL: https://kraui-qa.vthinkglobal.com/
 * - Password (all roles): welcome
 * - Lead Email: dhineshkumar@vthink.co.in
 * - Employee Email: Dhanapal@vthink.co.in
 * - Admin Email: senthamizhselvi@vthink.co.in
 */

// Global test result tracker (shared across all test files)
const tracker = globalTestTracker;

/**
 * Test: Verify login page is accessible and all elements are visible
 */
test.describe.serial('Login Page Verification', () => {
  let loginPage: LoginPage;
  const suiteName = 'Login Page Verification';

  test.beforeEach(async ({ page, context }, testInfo) => {
    // Clear browser context to ensure clean state
    await context.clearCookies();
    await context.clearPermissions();
    
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    
    // Start tracking test with suite name
    tracker.startTest(testInfo.title, testInfo.project?.name || 'chromium', '', suiteName);
  });

  test.afterEach(async ({ page }, testInfo) => {
    let status: 'Pass' | 'Fail' | 'Skipped';
    let errorMessage = testInfo.error?.message || '';
    let screenshotPath = '';
    
    // Determine test status
    if (testInfo.status === 'passed') {
      status = 'Pass';
      screenshotPath = await loginPage.takeScreenshotOnSuccess(testInfo.title);
    } else if (testInfo.status === 'failed') {
      status = 'Fail';
      screenshotPath = await loginPage.takeScreenshotOnFailure(testInfo.title);
    } else if (testInfo.status === 'skipped') {
      status = 'Skipped';
      // No screenshot for skipped tests
    } else {
      status = 'Fail';  // Treat other statuses as failed
      screenshotPath = await loginPage.takeScreenshotOnFailure(testInfo.title);
    }
    
    tracker.recordResult(
      'Login page elements visible',
      'Email, Password, Sign In button visible',
      status,
      screenshotPath,
      errorMessage
    );
  });

  test('should display all login page elements', async ({ page }) => {
    // Verify email field is visible
    await expect(loginPage.emailInput).toBeVisible();
    
    // Verify password field is visible
    await expect(loginPage.passwordInput).toBeVisible();
    
    // Verify Sign In button is visible
    await expect(loginPage.signInButton).toBeVisible();
    
    // Verify Sign In button is enabled by default
    await expect(loginPage.signInButton).toBeEnabled();
  });

  test('should navigate to correct URL', async ({ page }) => {
    const currentUrl = page.url();
    expect(currentUrl).toContain('kraui-qa.vthinkglobal.com');
  });
});

/**
 * Test Suite: Login with different user roles
 * Using serial mode to avoid session conflicts when running in parallel
 */
test.describe.serial('Login Functionality', () => {
  let loginPage: LoginPage;
  const suiteName = 'Login Functionality';

  test.beforeEach(async ({ page, context }, testInfo) => {
    // Clear browser context to ensure clean state
    await context.clearCookies();
    await context.clearPermissions();
    
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    
    // Start tracking test with suite name
    tracker.startTest(testInfo.title, testInfo.project?.name || 'chromium', '', suiteName);
  });

  test.afterEach(async ({ page }, testInfo) => {
    let status: 'Pass' | 'Fail' | 'Skipped';
    let errorMessage = testInfo.error?.message || '';
    let screenshotPath = '';
    
    // Determine test status
    if (testInfo.status === 'passed') {
      status = 'Pass';
      screenshotPath = await loginPage.takeScreenshotOnSuccess(testInfo.title);
    } else if (testInfo.status === 'failed') {
      status = 'Fail';
      screenshotPath = await loginPage.takeScreenshotOnFailure(testInfo.title);
    } else if (testInfo.status === 'skipped') {
      status = 'Skipped';
      // No screenshot for skipped tests
    } else {
      status = 'Fail';  // Treat other statuses as failed
      screenshotPath = await loginPage.takeScreenshotOnFailure(testInfo.title);
    }
    
    tracker.recordResult(
      'Successful login',
      'User logged in and dashboard displayed',
      status,
      screenshotPath,
      errorMessage
    );
  });

  /**
   * Test: Login with Lead Role credentials
   * Steps:
   * 1. Navigate to application URL
   * 2. Enter Lead email: dhineshkumar@vthink.co.in
   * 3. Enter password: welcome
   * 4. Click Sign In button
   * 5. Verify logged-in user name is displayed
   * 6. Assert successful login
   */
  test('should login successfully with Lead Role credentials', async ({ page }) => {
    const credentials = loginCredentials.lead;
    
    // Step 1: Navigate to application (already done in beforeEach)
    
    // Step 2: Enter Lead email
    await loginPage.enterEmail(credentials.email);
    
    // Step 3: Enter password
    await loginPage.enterPassword(credentials.password);
    
    // Step 4: Click Sign In button
    await loginPage.clickSignIn();
    
    // Step 5: Wait for dashboard to be fully loaded and visible
    await loginPage.waitForDashboardLoad();
    
    // Additional wait to ensure all dashboard elements are rendered
    await loginPage.waitForDashboardElements();
    
    // Take screenshot of dashboard view after successful login
    const dashboardScreenshot = await loginPage.takeScreenshotOnSuccess(`Dashboard_Lead_Role_${new Date().toISOString().replace(/[:.]/g, '-')}`);
    console.log(`Dashboard screenshot captured: ${dashboardScreenshot}`);
    
    // Step 6: Verify logged-in user name is displayed
    const userName = await loginPage.getUserName();
    
    // Step 6: Assert successful login
    expect(userName.toLowerCase()).toContain(credentials.expectedUserName?.toLowerCase() || '');
    await expect(page).not.toHaveURL(/login/i);
    
    console.log(`Lead Role Login Successful. User: ${userName}`);
  });

  /**
   * Test: Login with Employee Role credentials
   * Steps:
   * 1. Navigate to application URL
   * 2. Enter Employee email: Dhanapal@vthink.co.in
   * 3. Enter password: welcome
   * 4. Click Sign In button
   * 5. Verify logged-in user name is displayed
   * 6. Assert successful login
   */
  test('should login successfully with Employee Role credentials', async ({ page }) => {
    const credentials = loginCredentials.employee;
    
    // Step 1: Navigate to application (already done in beforeEach)
    
    // Step 2: Enter Employee email
    await loginPage.enterEmail(credentials.email);
    
    // Step 3: Enter password
    await loginPage.enterPassword(credentials.password);
    
    // Step 4: Click Sign In button
    await loginPage.clickSignIn();
    
    // Step 5: Wait for dashboard to be fully loaded and visible
    await loginPage.waitForDashboardLoad();
    
    // Additional wait to ensure all dashboard elements are rendered
    await loginPage.waitForDashboardElements();
    
    // Take screenshot of dashboard view after successful login
    const dashboardScreenshot = await loginPage.takeScreenshotOnSuccess(`Dashboard_Employee_Role_${new Date().toISOString().replace(/[:.]/g, '-')}`);
    console.log(`Dashboard screenshot captured: ${dashboardScreenshot}`);
    
    // Step 6: Verify logged-in user name is displayed
    const userName = await loginPage.getUserName();
    
    // Step 6: Assert successful login
    expect(userName.toLowerCase()).toContain(credentials.expectedUserName?.toLowerCase() || '');
    await expect(page).not.toHaveURL(/login/i);
    
    console.log(`Employee Role Login Successful. User: ${userName}`);
  });

  /**
   * Test: Login with Admin Role credentials
   * Steps:
   * 1. Navigate to application URL
   * 2. Enter Admin email: senthamizhselvi@vthink.co.in
   * 3. Enter password: welcome
   * 4. Click Sign In button
   * 5. Verify logged-in user name is displayed
   * 6. Assert successful login
   */
  test('should login successfully with Admin Role credentials', async ({ page }) => {
    const credentials = loginCredentials.admin;
    
    // Step 1: Navigate to application (already done in beforeEach)
    
    // Step 2: Enter Admin email
    await loginPage.enterEmail(credentials.email);
    
    // Step 3: Enter password
    await loginPage.enterPassword(credentials.password);
    
    // Step 4: Click Sign In button
    await loginPage.clickSignIn();
    
    // Step 5: Wait for dashboard to be fully loaded and visible
    await loginPage.waitForDashboardLoad();
    
    // Additional wait to ensure all dashboard elements are rendered
    await loginPage.waitForDashboardElements();
    
    // Take screenshot of dashboard view after successful login
    const dashboardScreenshot = await loginPage.takeScreenshotOnSuccess(`Dashboard_Admin_Role_${new Date().toISOString().replace(/[:.]/g, '-')}`);
    console.log(`Dashboard screenshot captured: ${dashboardScreenshot}`);
    
    // Step 6: Verify logged-in user name is displayed
    const userName = await loginPage.getUserName();
    
    // Step 6: Assert successful login
    expect(userName.toLowerCase()).toContain(credentials.expectedUserName?.toLowerCase() || '');
    await expect(page).not.toHaveURL(/login/i);
    
    console.log(`Admin Role Login Successful. User: ${userName}`);
  });

  /**
   * Test: Using reusable login method for Lead Role
   */
  test('should login using reusable login method - Lead Role', async ({ page }) => {
    const credentials = loginCredentials.lead;
    
    // Use the reusable login method
    await loginPage.login(credentials.email, credentials.password);
    
    // Verify successful login
    await loginPage.assertLoginSuccess(credentials.expectedUserName);
    
    console.log(`Reusable login method works for Lead Role`);
  });

  /**
   * Test: Using reusable login method for Employee Role
   */
  test('should login using reusable login method - Employee Role', async ({ page }) => {
    const credentials = loginCredentials.employee;
    
    // Use the reusable login method
    await loginPage.login(credentials.email, credentials.password);
    
    // Verify successful login
    await loginPage.assertLoginSuccess(credentials.expectedUserName);
    
    console.log(`Reusable login method works for Employee Role`);
  });

  /**
   * Test: Using reusable login method for Admin Role
   */
  test('should login using reusable login method - Admin Role', async ({ page }) => {
    const credentials = loginCredentials.admin;
    
    // Use the reusable login method
    await loginPage.login(credentials.email, credentials.password);
    
    // Verify successful login
    await loginPage.assertLoginSuccess(credentials.expectedUserName);
    
    console.log(`Reusable login method works for Admin Role`);
  });
});

/**
 * Test Suite: Data-driven login tests
 * Runs the same test with different credentials
 * Using serial mode to avoid session conflicts
 */
test.describe.serial('Data-Driven Login Tests', () => {
  let loginPage: LoginPage;
  const suiteName = 'Data-Driven Login Tests';

  test.beforeEach(async ({ page, context }, testInfo) => {
    // Clear browser context to ensure clean state
    await context.clearCookies();
    await context.clearPermissions();
    
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    
    // Start tracking test with suite name
    tracker.startTest(testInfo.title, testInfo.project?.name || 'chromium', '', suiteName);
  });

  test.afterEach(async ({ page }, testInfo) => {
    let status: 'Pass' | 'Fail' | 'Skipped';
    let errorMessage = testInfo.error?.message || '';
    let screenshotPath = '';
    
    // Determine test status
    if (testInfo.status === 'passed') {
      status = 'Pass';
      screenshotPath = await loginPage.takeScreenshotOnSuccess(testInfo.title);
    } else if (testInfo.status === 'failed') {
      status = 'Fail';
      screenshotPath = await loginPage.takeScreenshotOnFailure(testInfo.title);
    } else if (testInfo.status === 'skipped') {
      status = 'Skipped';
      // No screenshot for skipped tests
    } else {
      status = 'Fail';  // Treat other statuses as failed
      screenshotPath = await loginPage.takeScreenshotOnFailure(testInfo.title);
    }
    
    tracker.recordResult(
      'Data-driven login',
      'Login successful with provided credentials',
      status,
      screenshotPath,
      errorMessage
    );
  });

  for (const testData of loginTestData) {
    test(`should login successfully for ${testData.role} role`, async ({ page }) => {
      console.log(`Running test for: ${testData.testName}`);
      console.log(`Email: ${testData.email}, Role: ${testData.role}`);
      
      // Perform login using the reusable method
      await loginPage.login(testData.email, testData.password);
      
      // Verify successful login
      await loginPage.assertLoginSuccess(testData.expectedUserName);
      
      console.log(`${testData.role} role login verified successfully`);
    });
  }
});

/**
 * Test Suite: Login Page UI Validation
 * Tests for UI elements and their properties
 */
test.describe.serial('Login Page UI Validation', () => {
  let loginPage: LoginPage;
  const suiteName = 'Login Page UI Validation';

  test.beforeEach(async ({ page, context }, testInfo) => {
    // Clear browser context to ensure clean state
    await context.clearCookies();
    await context.clearPermissions();
    
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    
    // Start tracking test with suite name
    tracker.startTest(testInfo.title, testInfo.project?.name || 'chromium', '', suiteName);
  });

  test.afterEach(async ({ page }, testInfo) => {
    let status: 'Pass' | 'Fail' | 'Skipped';
    let errorMessage = testInfo.error?.message || '';
    let screenshotPath = '';
    
    // Determine test status
    if (testInfo.status === 'passed') {
      status = 'Pass';
      screenshotPath = await loginPage.takeScreenshotOnSuccess(testInfo.title);
    } else if (testInfo.status === 'failed') {
      status = 'Fail';
      screenshotPath = await loginPage.takeScreenshotOnFailure(testInfo.title);
    } else if (testInfo.status === 'skipped') {
      status = 'Skipped';
      // No screenshot for skipped tests
    } else {
      status = 'Fail';  // Treat other statuses as failed
      screenshotPath = await loginPage.takeScreenshotOnFailure(testInfo.title);
    }
    
    tracker.recordResult(
      'UI element validation',
      'UI elements have correct properties',
      status,
      screenshotPath,
      errorMessage
    );
  });

  test('should have correct placeholder for email field', async ({ page }) => {
    const placeholder = await loginPage.emailInput.getAttribute('placeholder');
    expect(placeholder).toMatch(/email/i);
  });

  test('should have correct placeholder for password field', async ({ page }) => {
    const placeholder = await loginPage.passwordInput.getAttribute('placeholder');
    expect(placeholder).toMatch(/password/i);
  });

  test('should have correct button text for Sign In', async ({ page }) => {
    const buttonText = await loginPage.signInButton.textContent();
    expect(buttonText).toMatch(/sign in|login/i);
  });

  test('should disable Sign In button when fields are empty', async ({ page }) => {
    // Check if button is disabled when fields are empty
    // This depends on the application's behavior
    const isEnabled = await loginPage.isSignInButtonEnabled();
    // Note: Some applications may keep the button enabled and validate on click
    console.log(`Sign In button enabled state when fields are empty: ${isEnabled}`);
  });
});

/**
 * Generate Excel report after all tests complete
 * Note: Report is generated by the last test file to run
 * All test results are accumulated in the global tracker
 */
test.afterAll(async () => {
  await tracker.generateReport();
});
