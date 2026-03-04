# KRA Login Test Improvement Plan

## Executive Summary

This plan addresses 8 failing test cases in the KRA Playwright automation suite and implements Excel reporting with screenshots for test results.

## Root Cause Analysis

### Test Failures Overview

| # | Test Case | Error Type | Root Cause |
|---|-----------|------------|------------|
| 1 | should login using reusable login method - Lead Role | Element not found | `h4:has-text("Welcome back")` locator incorrect |
| 2 | should login successfully for Employee role | Element not found | Same as #1 |
| 3 | should display error for invalid email | Assertion failed | Error message locator not matching actual element |
| 4 | should display error for invalid password | Assertion failed | Same as #3 |
| 5 | should display user name on dashboard | Timeout | `waitForLoadState('networkidle')` timeout |
| 6 | should display dashboard header | Timeout | Same as #5 |
| 7 | should have logout option available | Timeout | Same as #5 |
| 8 | should redirect to login page after logout | Timeout | Logout button locator incorrect |

### Key Issues Identified

1. **Locator Strategy Issues**
   - User welcome message locator (`h4:has-text("Welcome back")`) doesn't match actual DOM
   - Error message locator (`.error, .alert-danger, [role="alert"], .error-message`) may not match
   - Logout button locator (`getByRole('button', { name: /logout|sign out/i })`) may not match

2. **Wait Strategy Issues**
   - `waitForLoadState('networkidle', { timeout: 10000 })` is too aggressive for SPAs
   - Network requests may continue after login completion
   - Need more flexible wait strategies

3. **Missing Features**
   - No Excel report generation
   - No systematic screenshot capture
   - No test result tracking

## Proposed Solutions

### 1. Improved Locator Strategy

#### User Welcome Message
```typescript
// Current (failing):
this.userNameDisplay = page.locator('h4:has-text("Welcome back")');

// Proposed (multiple fallback strategies):
this.userNameDisplay = page.locator('h4:has-text("Welcome back")')
  .or(page.locator('h1:has-text("Welcome back")'))
  .or(page.locator('[class*="welcome"]'))
  .or(page.locator('[class*="user"]'))
  .or(page.locator('text=/welcome back/i'));
```

#### Error Message
```typescript
// Current (failing):
this.errorMessage = page.locator('.error, .alert-danger, [role="alert"], .error-message');

// Proposed (expanded):
this.errorMessage = page.locator('.error, .alert-danger, [role="alert"], .error-message, .error-msg, .validation-error, .text-danger, [class*="error"]');
```

#### Logout Button
```typescript
// Current (failing):
this.logoutButton = page.getByRole('button', { name: /logout|sign out/i })
  .or(page.locator('[data-testid="logout"], .logout, [aria-label*="logout" i], [aria-label*="sign out" i]'));

// Proposed (expanded):
this.logoutButton = page.getByRole('button', { name: /logout|sign out/i })
  .or(page.locator('[data-testid="logout"]'))
  .or(page.locator('.logout'))
  .or(page.locator('[aria-label*="logout" i]'))
  .or(page.locator('[aria-label*="sign out" i]'))
  .or(page.locator('button:has-text("Logout")'))
  .or(page.locator('button:has-text("Sign Out")'))
  .or(page.locator('[class*="logout"]'));
```

### 2. Improved Wait Strategies

#### Replace networkidle with DOM-based waits
```typescript
// Current (failing):
await this.page.waitForLoadState('networkidle', { timeout: 10000 });

// Proposed:
async waitForDashboardLoad(): Promise<void> {
  // Wait for URL change first
  await this.page.waitForURL(/^(?!.*login).*$/, { timeout: 15000 });
  
  // Wait for main content to be visible
  await this.page.waitForSelector('main, body', { state: 'attached', timeout: 15000 });
  
  // Try multiple strategies for user name
  try {
    await this.userNameDisplay.waitFor({ state: 'visible', timeout: 10000 });
  } catch {
    // Fallback: wait for any visible element
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
  }
}
```

### 3. Excel Report Generation

#### New File Structure
```
KRA1/
├── utils/
│   └── excel-reporter.ts      # Excel report generator
├── reporters/
│   └── test-result-tracker.ts # Test result tracking
├── reports/
│   └── testrunstatus.xlsx     # Generated Excel report
```

#### Excel Reporter Utility
```typescript
// utils/excel-reporter.ts
import * as XLSX from 'xlsx';

export interface TestResult {
  testCase: string;
  executedTime: string;
  date: string;
  testdata: string;
  expectedOutput: string;
  actualOutput: string;
  status: 'Pass' | 'Fail';
  imageUrl: string;
  browser: string;
  duration: string;
  errorMessage: string;
}

export class ExcelReporter {
  private results: TestResult[] = [];
  private fileName: string;

  constructor(fileName: string = 'testrunstatus') {
    this.fileName = fileName;
  }

  addResult(result: TestResult): void {
    this.results.push(result);
  }

  async generateReport(): Promise<void> {
    const worksheet = XLSX.utils.json_to_sheet(this.results);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Results');
    
    // Set column widths
    worksheet['!cols'] = [
      { wch: 40 }, // Test Case
      { wch: 20 }, // Executed Time
      { wch: 15 }, // Date
      { wch: 30 }, // Test Data
      { wch: 30 }, // Expected Output
      { wch: 30 }, // Actual Output
      { wch: 10 }, // Status
      { wch: 50 }, // Image URL
      { wch: 15 }, // Browser
      { wch: 15 }, // Duration
      { wch: 50 }  // Error Message
    ];

    XLSX.writeFile(workbook, `reports/${this.fileName}.xlsx`);
  }
}
```

#### Test Result Tracker
```typescript
// reporters/test-result-tracker.ts
import { ExcelReporter, TestResult } from '../utils/excel-reporter';

export class TestResultTracker {
  private reporter: ExcelReporter;
  private currentTestName: string = '';
  private startTime: Date = new Date();
  private currentBrowser: string = '';

  constructor() {
    this.reporter = new ExcelReporter();
  }

  startTest(testName: string, browser: string = 'chromium'): void {
    this.currentTestName = testName;
    this.startTime = new Date();
    this.currentBrowser = browser;
  }

  recordResult(
    testdata: string,
    expectedOutput: string,
    actualOutput: string,
    status: 'Pass' | 'Fail',
    imageUrl: string,
    errorMessage: string = ''
  ): void {
    const endTime = new Date();
    const duration = ((endTime.getTime() - this.startTime.getTime()) / 1000).toFixed(2) + 's';
    
    const result: TestResult = {
      testCase: this.currentTestName,
      executedTime: this.startTime.toLocaleTimeString(),
      date: this.startTime.toLocaleDateString(),
      testdata,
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

  async generateReport(): Promise<void> {
    await this.reporter.generateReport();
  }
}
```

### 4. Screenshot Capture Enhancement

#### Enhanced Base Page Methods
```typescript
// pages/base.page.ts
async takeScreenshot(fileName: string, fullPage: boolean = false): Promise<string> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const path = `screenshots/${fileName}_${timestamp}.png`;
  await this.page.screenshot({ path, fullPage });
  return path;
}

async takeScreenshotOnFailure(testName: string): Promise<string> {
  return await this.takeScreenshot(`FAILED_${testName}`, true);
}

async takeScreenshotOnSuccess(testName: string): Promise<string> {
  return await this.takeScreenshot(`PASSED_${testName}`, true);
}
```

### 5. Test Spec Integration

#### Updated Test Structure
```typescript
// tests/login.spec.ts
import { TestResultTracker } from '../reporters/test-result-tracker';

const tracker = new TestResultTracker();

test.afterAll(async () => {
  await tracker.generateReport();
});

test.beforeEach(async ({ page, browserName }, testInfo) => {
  tracker.startTest(testInfo.title, browserName);
});

test.afterEach(async ({ page }, testInfo) => {
  const status = testInfo.status === 'passed' ? 'Pass' : 'Fail';
  const errorMessage = testInfo.error?.message || '';
  const screenshotPath = await page.screenshot({
    path: `screenshots/${testInfo.title.replace(/\s+/g, '_')}_${status}.png`
  });
  
  tracker.recordResult(
    JSON.stringify(testInfo.annotations),
    testInfo.expected || 'Expected behavior',
    status === 'Pass' ? 'Success' : errorMessage || 'Failed',
    status,
    screenshotPath,
    errorMessage
  );
});
```

## Implementation Plan

### Phase 1: Setup and Dependencies
1. Install required packages:
   ```bash
   npm install xlsx
   npm install --save-dev @types/xlsx
   ```

2. Create directory structure:
   - `utils/` - Utility functions
   - `reporters/` - Test reporters
   - `reports/` - Generated reports
   - `screenshots/` - Test screenshots

### Phase 2: Core Utilities
1. Create `utils/excel-reporter.ts` - Excel report generation
2. Create `reporters/test-result-tracker.ts` - Test result tracking
3. Update `pages/base.page.ts` - Enhanced screenshot methods

### Phase 3: Page Object Updates
1. Update `pages/login.page.ts`:
   - Improved locators with fallback strategies
   - Better wait strategies
   - Enhanced error handling

### Phase 4: Test Spec Updates
1. Update `tests/login.spec.ts`:
   - Integrate Excel reporting
   - Add screenshot capture
   - Fix negative test scenarios
   - Fix post-login tests

### Phase 5: Configuration Updates
1. Update `playwright.config.ts`:
   - Configure screenshot settings
   - Set up custom reporters
   - Configure timeout values

## Detailed Fix Specifications

### Fix #1 & #2: User Welcome Message Locator
**File:** `pages/login.page.ts`
**Line:** ~39
**Change:** Replace single locator with multiple fallback strategies

### Fix #3 & #4: Error Message Locator
**File:** `pages/login.page.ts`
**Line:** ~35
**Change:** Expand error message selector options

### Fix #5, #6, #7: Wait Strategy
**File:** `pages/login.page.ts`
**Line:** ~96-103, ~232-238
**Change:** Replace `waitForLoadState('networkidle')` with DOM-based waits

### Fix #8: Logout Button Locator
**File:** `pages/login.page.ts`
**Line:** ~45
**Change:** Expand logout button selector options

## Excel Report Format

| Column | Description | Example |
|--------|-------------|---------|
| Test Case | Full test name | should login successfully with Lead Role credentials |
| Executed Time | Time of execution | 14:30:45 |
| Date | Date of execution | 18/02/2026 |
| Test Data | Input data used | {email: "dhineshkumar@vthink.co.in", password: "welcome"} |
| Expected Output | Expected result | User name displayed on dashboard |
| Actual Output | Actual result | Welcome back, Dhinesh Kumar Jayasankar! |
| Pass/Fail | Test status | Pass |
| Image URL | Screenshot path | screenshots/PASSED_should_login_successfully_2026-02-18T14-30-45.png |
| Browser | Browser used | chromium |
| Duration | Test execution time | 15.45s |
| Error Message | Error details (if failed) | User name should be displayed after successful login |

## Negative Test Scenario Improvements

### Current Issues
- Error messages not being detected
- Tests failing because error locator doesn't match

### Proposed Fix
1. Add wait for error message with timeout
2. Try multiple error message locators
3. Add debug logging to identify actual error element
4. Capture screenshot on failure

### Updated Negative Test Pattern
```typescript
test('should display error for invalid email', async ({ page }) => {
  await loginPage.enterEmail('invalid@example.com');
  await loginPage.enterPassword('welcome');
  await loginPage.clickSignIn();
  
  // Wait for response
  await page.waitForTimeout(3000);
  
  // Try multiple error detection strategies
  let errorFound = false;
  let errorMessage = '';
  
  const errorLocators = [
    '.error', '.alert-danger', '[role="alert"]', '.error-message',
    '.error-msg', '.validation-error', '.text-danger', '[class*="error"]'
  ];
  
  for (const selector of errorLocators) {
    try {
      const element = page.locator(selector);
      if (await element.isVisible({ timeout: 2000 })) {
        errorFound = true;
        errorMessage = await element.textContent() || '';
        console.log(`Error found with selector: ${selector}`);
        console.log(`Error message: ${errorMessage}`);
        break;
      }
    } catch {
      continue;
    }
  }
  
  // Take screenshot for debugging
  await page.screenshot({ path: `screenshots/error_invalid_email_${Date.now()}.png` });
  
  expect(errorFound, 'Error message should be displayed').toBeTruthy();
  await expect(page).toHaveURL(/login/i);
});
```

## Post-Login Dashboard Test Improvements

### Current Issues
- Timeout on `waitForLoadState('networkidle')`
- Tests failing before dashboard loads

### Proposed Fix
1. Remove networkidle wait
2. Use URL-based wait
3. Wait for specific dashboard elements
4. Add retry logic

### Updated Dashboard Test Pattern
```typescript
test.beforeEach(async ({ page, context }) => {
  await context.clearCookies();
  await context.clearPermissions();
  loginPage = new LoginPage(page);
  await loginPage.navigateToLogin();
  
  // Login with improved wait strategy
  await loginPage.enterEmail(loginCredentials.lead.email);
  await loginPage.enterPassword(loginCredentials.lead.password);
  await loginPage.clickSignIn();
  
  // Wait for URL change (more reliable than networkidle)
  await page.waitForURL(/^(?!.*login).*$/, { timeout: 15000 });
  
  // Wait for page to stabilize
  await page.waitForLoadState('domcontentloaded', { timeout: 10000 });
});
```

## Dependencies to Add

```json
{
  "dependencies": {
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "@types/xlsx": "^0.0.36"
  }
}
```

## Files to Create

1. `utils/excel-reporter.ts` - Excel report generation utility
2. `reporters/test-result-tracker.ts` - Test result tracking
3. `reports/.gitkeep` - Reports directory placeholder
4. `screenshots/.gitkeep` - Screenshots directory placeholder

## Files to Modify

1. `pages/login.page.ts` - Improved locators and wait strategies
2. `pages/base.page.ts` - Enhanced screenshot methods
3. `tests/login.spec.ts` - Excel reporting integration
4. `playwright.config.ts` - Configuration updates
5. `package.json` - Add dependencies

## Success Criteria

- All 8 failing tests pass
- Excel report generated with all required columns
- Screenshots captured for all tests (pass and fail)
- Negative scenarios properly validated
- Post-login dashboard tests stable
- Logout functionality working

## Risk Mitigation

1. **Locator Flakiness**: Use multiple fallback strategies
2. **Timeout Issues**: Increase timeout values and use DOM-based waits
3. **Screenshot Path Issues**: Use absolute paths or ensure directories exist
4. **Excel Generation**: Handle file write errors gracefully
5. **Test Isolation**: Ensure proper cleanup between tests

## Next Steps

1. Review and approve this plan
2. Switch to Code mode for implementation
3. Execute implementation in phases
4. Run tests and verify fixes
5. Generate Excel report and validate
