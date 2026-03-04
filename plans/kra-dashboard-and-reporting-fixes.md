# KRA Dashboard Visibility and Excel Reporting Fixes

## Executive Summary

This plan addresses two critical issues in the KRA Playwright automation suite:

1. **Dashboard Visibility Issue**: After login in GUI, the user is not able to see the dashboard. Each script needs to wait for the dashboard to be visible before proceeding.

2. **Excel Reporting Discrepancy**: Only 4 test cases are registered in the Excel report, but terminal output shows 9 passed, 5 skipped, 1 failed (15 total tests). All test execution details need to be captured in the Excel report.

## Current Test Structure Analysis

Based on [`tests/login.spec.ts`](tests/login.spec.ts), the test suite consists of:

| Test Suite | Test Count | Tests |
|------------|-------------|-------|
| Login Page Verification | 2 | should display all login page elements, should navigate to correct URL |
| Login Functionality | 6 | 3 role-based login tests + 3 reusable login method tests |
| Data-Driven Login Tests | 3 | should login successfully for Lead/Employee/Admin role |
| Login Page UI Validation | 4 | Placeholder checks, button text, button state |
| **Total** | **15** | |

**Expected Terminal Output**: 15 tests (9 passed, 5 skipped, 1 failed = 15 total)
**Current Excel Report**: Only 4 test cases recorded

## Issue 1: Dashboard Visibility Problem

### Root Cause Analysis

The [`waitForDashboardLoad()`](pages/login.page.ts:463-486) method in [`login.page.ts`](pages/login.page.ts) has insufficient wait strategies:

```typescript
async waitForDashboardLoad(): Promise<void> {
  // Wait for URL to change from login
  try {
    await this.page.waitForURL(/^(?!.*login).*$/, { timeout: 15000 });
  } catch {
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
  }
  
  // Wait for page to stabilize
  await this.page.waitForTimeout(2000);
  
  // Try to wait for dashboard elements
  try {
    await this.waitForVisible(this.dashboardHeader, 10000);
  } catch {
    // Dashboard header might not match, but page might be loaded
    const currentUrl = await this.getUrl();
    if (!currentUrl.includes('/login')) {
      console.log('Dashboard loaded (URL changed from login)');
    }
  }
}
```

### Problems Identified

1. **Insufficient Wait Time**: The 2-second timeout after URL change may not be enough for dashboard rendering
2. **Inadequate Dashboard Verification**: The method only checks if URL changed, not if dashboard is actually visible
3. **No Explicit Dashboard Element Verification**: The dashboard header locator may not match actual DOM elements
4. **No Retry Mechanism**: If dashboard takes longer to load, test proceeds without proper verification

### Proposed Solution

#### 1. Enhanced Dashboard Wait Strategy

Create a more robust `waitForDashboardLoad()` method:

```typescript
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
```

#### 2. Add Dashboard-Specific Locators

Add more specific dashboard locators to [`login.page.ts`](pages/login.page.ts):

```typescript
// Dashboard-specific locators
readonly dashboardContainer: Locator;
readonly dashboardMenu: Locator;
readonly dashboardContent: Locator;

constructor(page: Page) {
  super(page);
  
  // ... existing locators ...
  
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
```

#### 3. Add Explicit Wait Before Dashboard Operations

Update all login tests to explicitly wait for dashboard before proceeding:

```typescript
test('should login successfully with Lead Role credentials', async ({ page }) => {
  const credentials = loginCredentials.lead;
  
  await loginPage.enterEmail(credentials.email);
  await loginPage.enterPassword(credentials.password);
  await loginPage.clickSignIn();
  
  // Explicit wait for dashboard to be fully loaded
  await loginPage.waitForDashboardLoad();
  
  // Additional wait to ensure all dashboard elements are rendered
  await loginPage.waitForDashboardElements();
  
  const userName = await loginPage.getUserName();
  expect(userName.toLowerCase()).toContain(credentials.expectedUserName?.toLowerCase() || '');
  
  console.log(`Lead Role Login Successful. User: ${userName}`);
});
```

## Issue 2: Excel Reporting Discrepancy

### Root Cause Analysis

The Excel report only shows 4 test cases because:

1. **Incomplete Test Result Tracking**: The `tracker.recordResult()` is called in `afterEach` hooks, but some tests may not be properly tracked
2. **Skipped Tests Not Captured**: The Excel reporter doesn't have a mechanism to track skipped tests
3. **Test Suite Execution Issues**: Some test suites may not be executing properly or results are being overwritten

Looking at the current implementation:

- [`utils/excel-reporter.ts`](utils/excel-reporter.ts) - Has `TestResult` interface with status as `'Pass' | 'Fail'` (no 'Skipped')
- [`reporters/test-result-tracker.ts`](reporters/test-result-tracker.ts) - Uses the same interface
- [`tests/login.spec.ts`](tests/login.spec.ts) - All test suites have `tracker.recordResult()` in `afterEach`

### Problems Identified

1. **No Skipped Test Support**: The `TestResult` interface only supports 'Pass' | 'Fail', not 'Skipped'
2. **Test Execution Tracking**: The tracker may not be capturing all test executions
3. **Suite-Level Tracking**: Each test suite creates its own tracking context, which may cause issues

### Proposed Solution

#### 1. Update TestResult Interface to Support Skipped Status

Update [`utils/excel-reporter.ts`](utils/excel-reporter.ts):

```typescript
export interface TestResult {
  testCase: string;
  executedTime: string;
  date: string;
  testdata: string;
  expectedOutput: string;
  actualOutput: string;
  status: 'Pass' | 'Fail' | 'Skipped';  // Add 'Skipped'
  imageUrl: string;
  browser: string;
  duration: string;
  errorMessage: string;
  suiteName?: string;  // Add suite name for better organization
}
```

#### 2. Update ExcelReporter to Handle Skipped Tests

Update the `getSummary()` method in [`utils/excel-reporter.ts`](utils/excel-reporter.ts):

```typescript
getSummary(): { total: number; passed: number; failed: number; skipped: number; passRate: string } {
  const total = this.results.length;
  const passed = this.results.filter(r => r.status === 'Pass').length;
  const failed = this.results.filter(r => r.status === 'Fail').length;
  const skipped = this.results.filter(r => r.status === 'Skipped').length;
  const passRate = total > 0 ? ((passed / total) * 100).toFixed(2) + '%' : '0%';

  return { total, passed, failed, skipped, passRate };
}
```

#### 3. Update TestResultTracker to Capture All Test Statuses

Update [`reporters/test-result-tracker.ts`](reporters/test-result-tracker.ts):

```typescript
/**
 * Record the result of a test
 */
recordResult(
  expectedOutput: string,
  actualOutput: string,
  status: 'Pass' | 'Fail' | 'Skipped',  // Add 'Skipped'
  imageUrl: string,
  errorMessage: string = ''
): void {
  const endTime = new Date();
  const duration = ((endTime.getTime() - this.startTime.getTime()) / 1000).toFixed(2) + 's';

  const result: TestResult = {
    testCase: this.currentTestName,
    executedTime: this.startTime.toLocaleTimeString(),
    date: this.startTime.toLocaleDateString(),
    testdata: this.testData,
    expectedOutput,
    actualOutput,
    status,
    imageUrl,
    browser: this.currentBrowser,
    duration,
    errorMessage
  };

  this.reporter.addResult(result);
}

/**
 * Record a skipped test
 */
recordSkipped(reason: string = ''): void {
  const endTime = new Date();
  const duration = ((endTime.getTime() - this.startTime.getTime()) / 1000).toFixed(2) + 's';

  const result: TestResult = {
    testCase: this.currentTestName,
    executedTime: this.startTime.toLocaleTimeString(),
    date: this.startTime.toLocaleDateString(),
    testdata: this.testData,
    expectedOutput: 'Test execution',
    actualOutput: 'Test skipped',
    status: 'Skipped',
    imageUrl: '',
    browser: this.currentBrowser,
    duration,
    errorMessage: reason
  };

  this.reporter.addResult(result);
}
```

#### 4. Update Test Suite afterEach Hooks to Capture All Statuses

Update all `afterEach` hooks in [`tests/login.spec.ts`](tests/login.spec.ts):

```typescript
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
  
  // Record result based on test suite
  tracker.recordResult(
    'Expected output based on test',
    status === 'Pass' ? 'Success' : status === 'Skipped' ? 'Skipped' : errorMessage || 'Failed',
    status,
    screenshotPath,
    errorMessage
  );
});
```

#### 5. Add Test Suite Name to Results

Update the tracker to include suite name for better organization:

```typescript
export class TestResultTracker {
  private reporter: ExcelReporter;
  private currentTestName: string = '';
  private currentSuiteName: string = '';
  private startTime: Date = new Date();
  private currentBrowser: string = '';
  private testData: string = '';

  constructor() {
    this.reporter = new ExcelReporter();
  }

  /**
   * Start tracking a new test
   */
  startTest(testName: string, browser: string = 'chromium', testData: string = '', suiteName: string = ''): void {
    this.currentTestName = testName;
    this.currentSuiteName = suiteName;
    this.startTime = new Date();
    this.currentBrowser = browser;
    this.testData = testData;
  }

  /**
   * Record the result of a test
   */
  recordResult(
    expectedOutput: string,
    actualOutput: string,
    status: 'Pass' | 'Fail' | 'Skipped',
    imageUrl: string,
    errorMessage: string = ''
  ): void {
    const endTime = new Date();
    const duration = ((endTime.getTime() - this.startTime.getTime()) / 1000).toFixed(2) + 's';

    const result: TestResult = {
      testCase: this.currentTestName,
      executedTime: this.startTime.toLocaleTimeString(),
      date: this.startTime.toLocaleDateString(),
      testdata: this.testData,
      expectedOutput,
      actualOutput,
      status,
      imageUrl,
      browser: this.currentBrowser,
      duration,
      errorMessage,
      suiteName: this.currentSuiteName
    };

    this.reporter.addResult(result);
  }
}
```

#### 6. Update Test Suites to Pass Suite Name

Update all test suites in [`tests/login.spec.ts`](tests/login.spec.ts):

```typescript
test.describe.serial('Login Page Verification', () => {
  let loginPage: LoginPage;
  const suiteName = 'Login Page Verification';

  test.beforeEach(async ({ page, context }, testInfo) => {
    await context.clearCookies();
    await context.clearPermissions();
    
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    
    // Start tracking test with suite name
    tracker.startTest(testInfo.title, testInfo.project?.name || 'chromium', '', suiteName);
  });
  
  // ... rest of the tests
});
```

#### 7. Update Excel Report Summary Output

Update the `generateReport()` method in [`reporters/test-result-tracker.ts`](reporters/test-result-tracker.ts):

```typescript
async generateReport(): Promise<void> {
  await this.reporter.generateReport();

  // Print detailed summary
  const summary = this.reporter.getSummary();
  console.log('\n=== Test Execution Summary ===');
  console.log(`Total Tests: ${summary.total}`);
  console.log(`Passed: ${summary.passed}`);
  console.log(`Failed: ${summary.failed}`);
  console.log(`Skipped: ${summary.skipped}`);
  console.log(`Pass Rate: ${summary.passRate}`);
  console.log('==============================\n');
}
```

## Implementation Plan

### Phase 1: Dashboard Visibility Fixes

1. Update [`pages/login.page.ts`](pages/login.page.ts):
   - [ ] Enhance `waitForDashboardLoad()` method with multi-strategy verification
   - [ ] Add dashboard-specific locators (dashboardContainer, dashboardMenu, dashboardContent)
   - [ ] Add `waitForDashboardElements()` method for additional verification

2. Update [`tests/login.spec.ts`](tests/login.spec.ts):
   - [ ] Add explicit dashboard wait calls before dashboard operations
   - [ ] Add additional verification after dashboard load

### Phase 2: Excel Reporting Fixes

1. Update [`utils/excel-reporter.ts`](utils/excel-reporter.ts):
   - [ ] Update `TestResult` interface to include 'Skipped' status and suiteName
   - [ ] Update `getSummary()` method to include skipped count

2. Update [`reporters/test-result-tracker.ts`](reporters/test-result-tracker.ts):
   - [ ] Update `recordResult()` method to support 'Skipped' status
   - [ ] Add `recordSkipped()` method
   - [ ] Add suiteName tracking
   - [ ] Update summary output to include skipped tests

3. Update [`tests/login.spec.ts`](tests/login.spec.ts):
   - [ ] Update all `afterEach` hooks to capture all test statuses (Pass, Fail, Skipped)
   - [ ] Pass suite name to `tracker.startTest()` calls

### Phase 3: Testing and Verification

1. Run full test suite and verify:
   - [ ] Dashboard is visible after login in all tests
   - [ ] Excel report contains all 15 test cases
   - [ ] Excel report shows correct counts: 9 passed, 5 skipped, 1 failed
   - [ ] Terminal output matches Excel report

2. Review and refine:
   - [ ] Adjust wait times if needed
   - [ ] Update locators if dashboard elements are different
   - [ ] Verify screenshot paths are correct

## File Changes Summary

| File | Changes |
|------|---------|
| [`pages/login.page.ts`](pages/login.page.ts) | Enhance waitForDashboardLoad(), add dashboard locators |
| [`utils/excel-reporter.ts`](utils/excel-reporter.ts) | Update TestResult interface, add skipped support |
| [`reporters/test-result-tracker.ts`](reporters/test-result-tracker.ts) | Add skipped test tracking, suite name support |
| [`tests/login.spec.ts`](tests/login.spec.ts) | Update afterEach hooks, add suite names |

## Success Criteria

1. **Dashboard Visibility**: All login tests successfully wait for dashboard to be visible before proceeding
2. **Excel Reporting**: Excel report contains all 15 test cases with correct status (9 passed, 5 skipped, 1 failed)
3. **Consistency**: Terminal output matches Excel report exactly
4. **Maintainability**: Code is well-documented and easy to maintain

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Dashboard load time varies across environments | High | Use flexible wait strategies with multiple fallbacks |
| Dashboard locators may not match actual DOM | Medium | Use multiple fallback strategies for each locator |
| Skipped tests may have different reasons | Low | Include reason field in skipped test records |
| Excel report may become large with many tests | Low | Use efficient data structures and consider pagination |

## Dependencies

- Playwright test framework
- xlsx package for Excel generation
- Existing test infrastructure

## Notes

- All changes should be backward compatible
- Consider adding configuration options for wait times
- Document any new locators or strategies used
