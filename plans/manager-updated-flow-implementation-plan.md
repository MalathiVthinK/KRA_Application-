# Manager Updated Flow Implementation Plan

## Overview
Create a new Manager Page Object (`pages/manager.page.ts`) and update `tests/managerflow.spec.ts` to implement the Manager Updated Flow following the existing framework patterns.

## Manager Updated Flow Requirements

### Test Flow Steps
1. Login as Manager using existing `login()` method from LoginPage
2. After successful login, click on Menu option
3. From menu, click on "Assign Goals"
4. Verify navigation to Assign Goals page
5. Click on "Custom Goals" tab
6. Verify that "+ Create Custom Goal" button is present on the page
7. Add proper assertions for:
   - Assign Goals page visibility
   - Custom Goals tab selection
   - Presence and visibility of "+ Create Custom Goal" button
8. Capture screenshots for pass/fail similar to login tests
9. Logout if logout functionality exists

## Test Data
- **Email:** dhineshkumar@vthink.co.in (using existing Lead credentials as Manager)
- **Password:** welcome
- **Expected Username:** dhinesh kumar

## Files to Create/Modify

### 1. Create: `pages/manager.page.ts`

**Purpose:** Manager-specific page object with locators and actions for the Manager flow

**Class Structure:**
```typescript
import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class ManagerPage extends BasePage {
  // Locators
  readonly menuButton: Locator;
  readonly assignGoalsMenu: Locator;
  readonly assignGoalsPageHeader: Locator;
  readonly customGoalsTab: Locator;
  readonly createCustomGoalButton: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    // Initialize locators with multiple fallback strategies
  }

  // Methods
  async clickMenu(): Promise<void> { }
  async clickAssignGoals(): Promise<void> { }
  async isAssignGoalsPageVisible(): Promise<boolean> { }
  async clickCustomGoalsTab(): Promise<void> { }
  async isCustomGoalsTabSelected(): Promise<boolean> { }
  async isCreateCustomGoalButtonVisible(): Promise<boolean> { }
  async logout(): Promise<void> { }
}
```

**Locator Strategies:**
- Use multiple fallback strategies similar to `login.page.ts`
- Include aria-label, text-based, and class-based selectors
- Use `.or()` for fallback selectors

**Key Locators:**
```typescript
// Menu button
this.menuButton = page.getByRole('button', { name: /menu/i })
  .or(page.locator('[aria-label*="menu" i]'))
  .or(page.locator('.menu-button'))
  .or(page.locator('[class*="menu-toggle"]'))
  .first();

// Assign Goals menu item
this.assignGoalsMenu = page.getByRole('link', { name: /assign goals/i })
  .or(page.locator('a:has-text("Assign Goals")'))
  .or(page.locator('[class*="assign"]'))
  .or(page.locator('[class*="goals"]'))
  .first();

// Assign Goals page header
this.assignGoalsPageHeader = page.locator('h1:has-text("Assign Goals")')
  .or(page.locator('h2:has-text("Assign Goals")'))
  .or(page.locator('[class*="assign-goals"]'))
  .first();

// Custom Goals tab
this.customGoalsTab = page.getByRole('tab', { name: /custom goals/i })
  .or(page.locator('button:has-text("Custom Goals")'))
  .or(page.locator('[class*="custom-goals"]'))
  .or(page.locator('[data-tab="custom-goals"]'))
  .first();

// Create Custom Goal button
this.createCustomGoalButton = page.getByRole('button', { name: /create custom goal/i })
  .or(page.locator('button:has-text("+ Create Custom Goal")'))
  .or(page.locator('button:has-text("Create Custom Goal")'))
  .or(page.locator('[class*="create-goal"]'))
  .first();

// Logout button (if not using loginPage.logout())
this.logoutButton = page.getByRole('button', { name: /logout|sign out/i })
  .or(page.locator('a:has-text("Logout")'))
  .or(page.locator('a:has-text("Sign Out")'))
  .first();
```

### 2. Update: `tests/managerflow.spec.ts`

**Test Suite Structure:**
```typescript
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ManagerPage } from '../pages/manager.page';
import { TestResultTracker } from '../reporters/test-result-tracker';

// Manager credentials
const MANAGER_EMAIL = 'dhineshkumar@vthink.co.in';
const MANAGER_PASSWORD = 'welcome';
const MANAGER_USERNAME = 'dhinesh kumar';

// Global test result tracker
const tracker = new TestResultTracker();

test.describe.serial('Manager Assign Goals Flow', () => {
  let loginPage: LoginPage;
  let managerPage: ManagerPage;
  const suiteName = 'Manager Assign Goals Flow';

  test.beforeEach(async ({ page, context }, testInfo) => {
    await context.clearCookies();
    await context.clearPermissions();
    
    loginPage = new LoginPage(page);
    managerPage = new ManagerPage(page);
    await loginPage.navigateToLogin();
    
    tracker.startTest(testInfo.title, testInfo.project?.name || 'chromium', '', suiteName);
  });

  test.afterEach(async ({ page }, testInfo) => {
    let status: 'Pass' | 'Fail' | 'Skipped';
    let errorMessage = testInfo.error?.message || '';
    let screenshotPath = '';
    
    if (testInfo.status === 'passed') {
      status = 'Pass';
      screenshotPath = await loginPage.takeScreenshotOnSuccess(testInfo.title);
    } else if (testInfo.status === 'failed') {
      status = 'Fail';
      screenshotPath = await loginPage.takeScreenshotOnFailure(testInfo.title);
    } else if (testInfo.status === 'skipped') {
      status = 'Skipped';
    } else {
      status = 'Fail';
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
```

**Test Cases:**

#### Test 1: Navigate to Assign Goals Page
```typescript
test('should navigate to Assign Goals page after login', async ({ page }) => {
  // Step 1: Login as Manager using existing reusable login method
  await loginPage.login(MANAGER_EMAIL, MANAGER_PASSWORD);
  await loginPage.waitForDashboardLoad();
  
  // Step 2: Click on Menu option
  await managerPage.clickMenu();
  
  // Step 3: Click on Assign Goals
  await managerPage.clickAssignGoals();
  
  // Step 4: Verify navigation to Assign Goals page
  expect(await managerPage.isAssignGoalsPageVisible()).toBeTruthy();
  
  console.log('Successfully navigated to Assign Goals page');
});
```

#### Test 2: Verify Custom Goals Tab and Create Button
```typescript
test('should verify Custom Goals tab and Create Custom Goal button', async ({ page }) => {
  // Step 1: Login as Manager
  await loginPage.login(MANAGER_EMAIL, MANAGER_PASSWORD);
  await loginPage.waitForDashboardLoad();
  
  // Step 2: Navigate to Assign Goals page
  await managerPage.clickMenu();
  await managerPage.clickAssignGoals();
  
  // Step 3: Verify Assign Goals page is visible
  expect(await managerPage.isAssignGoalsPageVisible()).toBeTruthy();
  
  // Step 4: Click on Custom Goals tab
  await managerPage.clickCustomGoalsTab();
  
  // Step 5: Verify Custom Goals tab is selected
  expect(await managerPage.isCustomGoalsTabSelected()).toBeTruthy();
  
  // Step 6: Verify Create Custom Goal button is visible
  expect(await managerPage.isCreateCustomGoalButtonVisible()).toBeTruthy();
  
  console.log('Custom Goals tab and Create Custom Goal button verified successfully');
});
```

#### Test 3: Complete Manager Assign Goals Flow
```typescript
test('should complete Manager Assign Goals flow with all verifications', async ({ page }) => {
  // Step 1: Login as Manager
  await loginPage.login(MANAGER_EMAIL, MANAGER_PASSWORD);
  await loginPage.waitForDashboardLoad();
  
  // Verify login success
  const userName = await loginPage.getUserName();
  expect(userName.toLowerCase()).toContain(MANAGER_USERNAME.toLowerCase());
  console.log(`Manager logged in successfully. User: ${userName}`);
  
  // Step 2: Click on Menu option
  await managerPage.clickMenu();
  console.log('Menu clicked');
  
  // Step 3: Click on Assign Goals
  await managerPage.clickAssignGoals();
  console.log('Assign Goals clicked');
  
  // Step 4: Verify navigation to Assign Goals page
  expect(await managerPage.isAssignGoalsPageVisible()).toBeTruthy();
  console.log('Assign Goals page verified');
  
  // Step 5: Click on Custom Goals tab
  await managerPage.clickCustomGoalsTab();
  console.log('Custom Goals tab clicked');
  
  // Step 6: Verify Custom Goals tab is selected
  expect(await managerPage.isCustomGoalsTabSelected()).toBeTruthy();
  console.log('Custom Goals tab selection verified');
  
  // Step 7: Verify Create Custom Goal button is present and visible
  expect(await managerPage.isCreateCustomGoalButtonVisible()).toBeTruthy();
  console.log('Create Custom Goal button verified');
  
  // Step 8: Take screenshot of complete flow
  const flowScreenshot = await loginPage.takeScreenshotOnSuccess(`Manager_Assign_Goals_Flow_${new Date().toISOString().replace(/[:.]/g, '-')}`);
  console.log(`Manager Assign Goals flow screenshot captured: ${flowScreenshot}`);
  
  // Step 9: Logout if functionality exists
  try {
    await loginPage.logout();
    console.log('Logout successful');
  } catch (error) {
    console.log('Logout functionality may not be available or already logged out');
  }
  
  console.log('Manager Assign Goals flow completed successfully');
});
```

**afterAll Hook:**
```typescript
test.afterAll(async () => {
  await tracker.generateReport();
});
```

## Framework Pattern Requirements

### Code Style Consistency
1. **Import statements** - Follow same order as `login.spec.ts`
2. **Constants** - Define at top of file (MANAGER_EMAIL, MANAGER_PASSWORD, MANAGER_USERNAME)
3. **Global tracker** - `const tracker = new TestResultTracker();`
4. **Suite name** - Define in describe block: `const suiteName = 'Manager Assign Goals Flow';`

### Test Structure
1. **Use `test.describe.serial()`** - To avoid session conflicts
2. **beforeEach hook** - Clear cookies/permissions, initialize pages, start tracker
3. **afterEach hook** - Determine status, capture screenshot, record result
4. **afterAll hook** - Generate Excel report

### Screenshot Pattern
- Use `takeScreenshotOnSuccess()` for passed tests
- Use `takeScreenshotOnFailure()` for failed tests
- No screenshot for skipped tests

### Assertion Pattern
- Use `expect()` from Playwright
- Verify visibility: `expect(element).toBeVisible()` or `expect(await isVisible()).toBeTruthy()`
- Verify text content: `expect(text.toLowerCase()).toContain(expected.toLowerCase())`

### Reusable Methods
- Use existing `loginPage.login(email, password)` method
- Use existing `loginPage.waitForDashboardLoad()` method
- Use existing `loginPage.getUserName()` method
- Use existing `loginPage.logout()` method

## Key Principles

1. **DO NOT modify** `pages/login.page.ts`
2. **DO NOT modify** `tests/login.spec.ts`
3. **Reuse existing login() method** - Do NOT duplicate login logic
4. **Follow exact code style** from `login.spec.ts`
5. **Use TestResultTracker** for all test reporting
6. **Capture screenshots** for both pass and fail scenarios
7. **Use test.describe.serial()** to avoid session conflicts
8. **Clean browser state** in beforeEach (clear cookies/permissions)
9. **Proper assertions** using expect() from Playwright
10. **Keep methods reusable** - Don't hardcode values

## Testing Considerations

1. **Wait Strategies:** Use appropriate waits for page elements to load
2. **Timeout Handling:** Consider extending timeouts for page navigation
3. **Error Handling:** Proper error messages in tracker for failed tests
4. **Screenshot Naming:** Follow existing pattern with timestamps
5. **Logout:** Attempt logout if functionality exists (handle gracefully if not)
6. **Locator Flexibility:** Use multiple fallback strategies for locators

## Success Criteria

- All test cases follow the same pattern as `login.spec.ts`
- Manager login uses existing `login()` method
- All Assign Goals flow steps are validated with proper assertions
- Screenshots are captured for all test outcomes
- TestResultTracker generates proper Excel report
- Code is clean, scalable, and maintainable
- No modifications to existing protected files

## Files NOT to Modify
- `pages/login.page.ts`
- `tests/login.spec.ts`
- `test-data/login-data.ts`
- `pages/base.page.ts`
- `reporters/test-result-tracker.ts`
- `utils/excel-reporter.ts`
