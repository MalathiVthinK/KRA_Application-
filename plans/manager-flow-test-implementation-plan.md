# Manager Flow Test Implementation Plan

## Overview
Create a new test file `tests/managerflow.spec.ts` following the same structure and coding pattern as `tests/login.spec.ts` for testing Manager-specific dashboard functionality.

## Test Data
- **Email:** dhineshkumar@vthink.co.in (using existing Lead credentials)
- **Password:** welcome
- **Expected Username:** dhinesh kumar

## File Structure
```
tests/
├── login.spec.ts (DO NOT MODIFY)
└── managerflow.spec.ts (NEW FILE TO CREATE)
```

## Implementation Details

### 1. File Header and Imports
```typescript
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { TestResultTracker } from '../reporters/test-result-tracker';
```

### 2. Test Suite Structure
Use `test.describe.serial()` for the Manager Flow tests:
- **Suite Name:** Manager Dashboard Flow
- **Global Tracker:** `const tracker = new TestResultTracker();`

### 3. Test Cases to Implement

#### Test 1: Manager Login and Dashboard Verification
- **Test Name:** `should login as Manager and verify dashboard loads`
- **Steps:**
  1. Login using existing `login()` method from LoginPage
  2. Verify Manager Dashboard loads successfully
  3. Validate Manager-specific welcome message/username
  4. Take screenshot on success

#### Test 2: Verify Manager Dashboard Sections - My Goals Overview
- **Test Name:** `should display My Goals Overview section`
- **Steps:**
  1. Login as Manager
  2. Verify "My Goals Overview" section is visible
  3. Take screenshot on success/failure

#### Test 3: Verify Manager Dashboard Sections - Direct Employee
- **Test Name:** `should display Direct Employee section`
- **Steps:**
  1. Login as Manager
  2. Verify "Direct Employee" section is visible
  3. Take screenshot on success/failure

#### Test 4: Verify Manager Dashboard Sections - Indirect Employee
- **Test Name:** `should display Indirect Employee section`
- **Steps:**
  1. Login as Manager
  2. Verify "Indirect Employee" section is visible
  3. Take screenshot on success/failure

#### Test 5: Complete Manager Flow (All Sections)
- **Test Name:** `should verify all Manager dashboard sections are visible`
- **Steps:**
  1. Login as Manager
  2. Verify welcome message
  3. Verify My Goals Overview section
  4. Verify Direct Employee section
  5. Verify Indirect Employee section
  6. Logout if functionality exists
  7. Take screenshot on success/failure

### 4. Code Pattern Requirements

#### beforeEach Hook
```typescript
test.beforeEach(async ({ page, context }, testInfo) => {
  await context.clearCookies();
  await context.clearPermissions();
  
  loginPage = new LoginPage(page);
  await loginPage.navigateToLogin();
  
  tracker.startTest(testInfo.title, testInfo.project?.name || 'chromium', '', suiteName);
});
```

#### afterEach Hook
```typescript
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
    expectedOutput,
    actualOutput,
    status,
    screenshotPath,
    errorMessage
  );
});
```

#### afterAll Hook
```typescript
test.afterAll(async () => {
  await tracker.generateReport();
});
```

### 5. Locator Strategies for Dashboard Sections

Since the exact locators for Manager dashboard sections are not defined in LoginPage, we need to use flexible locators:

```typescript
// My Goals Overview section
const myGoalsOverview = page.locator('text=/my goals overview/i')
  .or(page.locator('[class*="goals"]'))
  .or(page.locator('[class*="overview"]'))
  .first();

// Direct Employee section
const directEmployee = page.locator('text=/direct employee/i')
  .or(page.locator('[class*="direct"]'))
  .or(page.locator('[class*="employee"]'))
  .first();

// Indirect Employee section
const indirectEmployee = page.locator('text=/indirect employee/i')
  .or(page.locator('[class*="indirect"]'))
  .or(page.locator('[class*="employee"]'))
  .first();
```

### 6. Assertion Pattern
```typescript
// Verify element is visible
await expect(elementLocator).toBeVisible();

// Verify text content
const text = await elementLocator.textContent();
expect(text?.toLowerCase()).toContain(expectedText.toLowerCase());

// Verify URL
await expect(page).not.toHaveURL(/login/i);
```

### 7. Constants
```typescript
const MANAGER_EMAIL = 'dhineshkumar@vthink.co.in';
const MANAGER_PASSWORD = 'welcome';
const MANAGER_USERNAME = 'dhinesh kumar';
```

## Key Principles

1. **Reuse existing login method** - Do NOT duplicate login logic
2. **Follow exact code style** from login.spec.ts
3. **Use TestResultTracker** for all test reporting
4. **Capture screenshots** for both pass and fail scenarios
5. **Use test.describe.serial()** to avoid session conflicts
6. **Clean browser state** in beforeEach (clear cookies/permissions)
7. **Proper assertions** using expect() from Playwright

## Files to Create
- `tests/managerflow.spec.ts` - New test file

## Files NOT to Modify
- `pages/login.page.ts`
- `tests/login.spec.ts`
- `test-data/login-data.ts`
- `pages/base.page.ts`
- `reporters/test-result-tracker.ts`
- `utils/excel-reporter.ts`

## Testing Considerations

1. **Wait Strategies:** Use appropriate waits for dashboard elements to load
2. **Timeout Handling:** Consider extending timeouts for dashboard sections
3. **Error Handling:** Proper error messages in tracker for failed tests
4. **Screenshot Naming:** Follow existing pattern with timestamps
5. **Logout:** Attempt logout if functionality exists (handle gracefully if not)

## Success Criteria

- All test cases follow the same pattern as login.spec.ts
- Manager login uses existing `login()` method
- All dashboard sections are validated with proper assertions
- Screenshots are captured for all test outcomes
- TestResultTracker generates proper Excel report
- Code is clean, scalable, and maintainable
