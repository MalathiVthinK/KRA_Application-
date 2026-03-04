import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ManagerPage } from '../pages/manager.page';
import { globalTestTracker } from '../reporters/global-test-tracker';

/**
 * Test Suite: Manager Assign Goals Flow
 *
 * This test suite covers Manager-specific Assign Goals functionality:
 * - Login as Manager using existing login() method
 * - Navigate to Assign Goals page via Menu
 * - Verify Assign Goals page visibility
 * - Click on Custom Goals tab
 * - Verify Create Custom Goal button presence
 * - Logout if functionality exists
 *
 * Test Data:
 * - Email: dhineshkumar@vthink.co.in
 * - Password: welcome
 * - Expected Username: dhinesh kumar
 */

// Manager credentials
const MANAGER_EMAIL = 'dhineshkumar@vthink.co.in';
const MANAGER_PASSWORD = 'welcome';
const MANAGER_USERNAME = 'dhinesh kumar';

// Global test result tracker (shared across all test files)
const tracker = globalTestTracker;

/**
 * Test: Navigate to Assign Goals page after login
 * Steps:
 * 1. Login as Manager using existing login() method
 * 2. Click on Menu option
 * 3. Click on Assign Goals
 * 4. Verify navigation to Assign Goals page
 * 5. Take screenshot on success/failure
 */
test.describe.serial('Manager Assign Goals Flow', () => {
  let loginPage: LoginPage;
  let managerPage: ManagerPage;
  const suiteName = 'Manager Assign Goals Flow';

  test.beforeEach(async ({ page, context }, testInfo) => {
    // Clear browser context to ensure clean state
    await context.clearCookies();
    await context.clearPermissions();
    
    loginPage = new LoginPage(page);
    managerPage = new ManagerPage(page);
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
      'Manager Assign Goals flow',
      'Manager navigated to Assign Goals and verified Custom Goals',
      status,
      screenshotPath,
      errorMessage
    );
  });

  test('should navigate to Assign Goals page after login', async ({ page }) => {
    // Step 1: Login as Manager using existing reusable login method
    await loginPage.login(MANAGER_EMAIL, MANAGER_PASSWORD);
    
    // Wait for dashboard to be fully loaded and visible
    await loginPage.waitForDashboardLoad();
    
    // Additional wait to ensure all dashboard elements are rendered
    await loginPage.waitForDashboardElements();
    
    console.log('Manager logged in successfully');
    
    // Step 2: Click on Menu option
    await managerPage.clickMenu();
    
    // Step 3: Click on Assign Goals
    await managerPage.clickAssignGoals();
    
    // Step 4: Verify navigation to Assign Goals page
    const isAssignGoalsPageVisible = await managerPage.isAssignGoalsPageVisible();
    expect(isAssignGoalsPageVisible).toBeTruthy();
    
    console.log('Successfully navigated to Assign Goals page');
  });

  /**
   * Test: Verify Custom Goals tab and Create Custom Goal button
   * Steps:
   * 1. Login as Manager
   * 2. Navigate to Assign Goals page
   * 3. Verify Assign Goals page is visible
   * 4. Click on Custom Goals tab
   * 5. Verify Custom Goals tab is selected
   * 6. Verify Create Custom Goal button is visible
   * 7. Take screenshot on success/failure
   */
  test('should verify Custom Goals tab and Create Custom Goal button', async ({ page }) => {
    // Step 1: Login as Manager using existing reusable login method
    await loginPage.login(MANAGER_EMAIL, MANAGER_PASSWORD);
    
    // Wait for dashboard to be fully loaded
    await loginPage.waitForDashboardLoad();
    await loginPage.waitForDashboardElements();
    
    console.log('Manager logged in successfully');
    
    // Step 2: Navigate to Assign Goals page
    await managerPage.clickMenu();
    await managerPage.clickAssignGoals();
    
    // Step 3: Verify Assign Goals page is visible
    const isAssignGoalsPageVisible = await managerPage.isAssignGoalsPageVisible();
    expect(isAssignGoalsPageVisible).toBeTruthy();
    console.log('Assign Goals page verified');
    
    // Step 4: Click on Custom Goals tab
    await managerPage.clickCustomGoalsTab();
    
    // Step 5: Verify Custom Goals tab is selected
    const isCustomGoalsTabSelected = await managerPage.isCustomGoalsTabSelected();
    expect(isCustomGoalsTabSelected).toBeTruthy();
    console.log('Custom Goals tab selection verified');
    
    // Step 6: Verify Create Custom Goal button is visible
    const isCreateCustomGoalButtonVisible = await managerPage.isCreateCustomGoalButtonVisible();
    expect(isCreateCustomGoalButtonVisible).toBeTruthy();
    console.log('Create Custom Goal button verified');
    
    console.log('Custom Goals tab and Create Custom Goal button verified successfully');
  });

  /**
   * Test: Complete Manager Assign Goals Flow with all verifications
   * Steps:
   * 1. Login as Manager
   * 2. Verify welcome message
   * 3. Click on Menu option
   * 4. Click on Assign Goals
   * 5. Verify Assign Goals page is visible
   * 6. Click on Custom Goals tab
   * 7. Verify Custom Goals tab is selected
   * 8. Verify Create Custom Goal button is present and visible
   * 9. Logout if functionality exists
   * 10. Take screenshot on success/failure
   */
  test('should complete Manager Assign Goals flow with all verifications', async ({ page }) => {
    // Step 1: Login as Manager using existing reusable login method
    await loginPage.login(MANAGER_EMAIL, MANAGER_PASSWORD);
    
    // Wait for dashboard to be fully loaded
    await loginPage.waitForDashboardLoad();
    await loginPage.waitForDashboardElements();
    
    // Verify login success
    const userName = await loginPage.getUserName();
    expect(userName.toLowerCase()).toContain(MANAGER_USERNAME.toLowerCase());
    console.log(`Manager logged in successfully. User: ${userName}`);
    
    // Step 2: Verify welcome message
    expect(userName.toLowerCase()).toContain(MANAGER_USERNAME.toLowerCase());
    console.log(`Manager welcome message verified. User: ${userName}`);
    
    // Step 3: Click on Menu option
    await managerPage.clickMenu();
    console.log('Menu clicked');
    
    // Step 4: Click on Assign Goals
    await managerPage.clickAssignGoals();
    console.log('Assign Goals clicked');
    
    // Step 5: Verify Assign Goals page is visible
    const isAssignGoalsPageVisible = await managerPage.isAssignGoalsPageVisible();
    expect(isAssignGoalsPageVisible).toBeTruthy();
    console.log('Assign Goals page verified');
    
    // Step 6: Click on Custom Goals tab
    await managerPage.clickCustomGoalsTab();
    console.log('Custom Goals tab clicked');
    
    // Step 7: Verify Custom Goals tab is selected
    const isCustomGoalsTabSelected = await managerPage.isCustomGoalsTabSelected();
    expect(isCustomGoalsTabSelected).toBeTruthy();
    console.log('Custom Goals tab selection verified');
    
    // Step 8: Verify Create Custom Goal button is present and visible
    const isCreateCustomGoalButtonVisible = await managerPage.isCreateCustomGoalButtonVisible();
    expect(isCreateCustomGoalButtonVisible).toBeTruthy();
    console.log('Create Custom Goal button verified');
    
    // Step 9: Take screenshot of complete flow
    const flowScreenshot = await loginPage.takeScreenshotOnSuccess(`Manager_Assign_Goals_Flow_${new Date().toISOString().replace(/[:.]/g, '-')}`);
    console.log(`Manager Assign Goals flow screenshot captured: ${flowScreenshot}`);
    
    // Step 10: Logout if functionality exists
    try {
      await loginPage.logout();
      console.log('Logout successful');
    } catch (error) {
      console.log('Logout functionality may not be available or already logged out');
    }
    
    console.log('Manager Assign Goals flow completed successfully');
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
