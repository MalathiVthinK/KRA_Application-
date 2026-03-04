# KRA Application - Playwright Automation Framework

This is a Playwright automation framework using TypeScript for testing the KRA application login module.

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Running Tests](#running-tests)
- [Test Reports](#test-reports)
- [Page Object Model](#page-object-model)
- [Test Data](#test-data)
- [Test Scenarios](#test-scenarios)
- [Troubleshooting](#troubleshooting)

## 🎯 Project Overview

- **Framework**: Playwright with TypeScript
- **Pattern**: Page Object Model (POM)
- **Base URL**: https://kraui-qa.vthinkglobal.com/
- **Test Coverage**: Login module with multiple user roles

## 📦 Prerequisites

Before setting up this project, ensure you have the following installed:

- **Node.js**: v16 or higher
- **npm**: v7 or higher (comes with Node.js)

Check your versions:
```bash
node --version
npm --version
```

## 🚀 Installation

### Step 1: Install Dependencies

Run the following command to install all required dependencies:

```bash
npm install
```

### Step 2: Install Playwright Browsers

After installing dependencies, install the Playwright browsers:

```bash
npm run install:browsers
```

Or using npx:
```bash
npx playwright install
```

## 📁 Project Structure

```
KRA1/
├── pages/                    # Page Object Model classes
│   ├── base.page.ts         # Base page with common methods
│   └── login.page.ts        # Login page object
├── test-data/               # Test data files
│   └── login-data.ts        # Login credentials for different roles
├── tests/                   # Test specifications
│   └── login.spec.ts        # Login test cases
├── plans/                   # Planning documents
│   └── playwright-kra-login-automation.md
├── playwright.config.ts     # Playwright configuration
├── package.json             # Project dependencies
├── tsconfig.json            # TypeScript configuration
├── .gitignore              # Git ignore file
└── README.md               # This file
```

## ⚙️ Configuration

### Playwright Configuration

The [`playwright.config.ts`](playwright.config.ts) file contains:

- **Base URL**: `https://kraui-qa.vthinkglobal.com/`
- **Browsers**: Chromium, Firefox, WebKit
- **Timeouts**: Action timeout (10s), Navigation timeout (30s)
- **Reporters**: HTML, List, JSON
- **Screenshots/Videos**: Captured on failure only

### TypeScript Configuration

The [`tsconfig.json`](tsconfig.json) file includes:

- **Target**: ES2020
- **Module**: CommonJS
- **Strict mode**: Enabled
- **Path aliases**: `@pages/*`, `@tests/*`, `@data/*`

## 🧪 Running Tests

### Run All Tests

```bash
npm test
```

### Run Tests in Headed Mode (with browser window visible)

```bash
npm run test:headed
```

### Run Tests with UI Mode (interactive debugging)

```bash
npm run test:ui
```

### Run Tests in Debug Mode

```bash
npm run test:debug
```

### Run Specific Test File

```bash
npx playwright test tests/login.spec.ts
```

### Run Specific Test

```bash
npx playwright test -g "should login successfully with Lead Role"
```

### Run Tests in Specific Browser

```bash
# Chromium
npx playwright test --project=chromium

# Firefox
npx playwright test --project=firefox

# WebKit
npx playwright test --project=webkit
```

## 📊 Test Reports

### View HTML Report

After running tests, view the HTML report:

```bash
npm run test:report
```

Or open the report directly:
```bash
npx playwright show-report
```

### Report Location

- **HTML Report**: `playwright-report/index.html`
- **JSON Report**: `test-results/results.json`
- **Screenshots**: `test-results` (on failure)
- **Videos**: `test-results` (on failure)
- **Traces**: `test-results` (on retry)

## 📄 Page Object Model

### BasePage Class

The [`BasePage`](pages/base.page.ts) class provides common methods:

- Navigation methods (`navigate`, `reload`, `goBack`, `goForward`)
- Interaction methods (`click`, `fill`, `clear`, `selectOption`)
- Verification methods (`isVisible`, `isEnabled`, `isChecked`)
- Wait methods (`waitForVisible`, `waitForHidden`, `waitForAttached`)
- Assertion methods (`assertVisible`, `assertText`, `assertUrl`)
- Utility methods (`getText`, `getValue`, `takeScreenshot`)

### LoginPage Class

The [`LoginPage`](pages/login.page.ts) class extends BasePage and provides:

**Locators:**
- `emailInput` - Email input field
- `passwordInput` - Password input field
- `signInButton` - Sign In button
- `userNameDisplay` - User name on dashboard
- `errorMessage` - Error message display

**Methods:**
- `navigateToLogin()` - Navigate to login page
- `enterEmail(email)` - Enter email
- `enterPassword(password)` - Enter password
- `clickSignIn()` - Click Sign In button
- `login(email, password)` - Complete login operation
- `getUserName()` - Get logged-in user name
- `isLoginSuccessful()` - Check if login is successful
- `getErrorMessage()` - Get error message
- `assertLoginSuccess(expectedUserName)` - Assert successful login
- `assertLoginFailure(expectedErrorMessage)` - Assert login failure

## 📋 Test Data

### Login Credentials

Test credentials are defined in [`test-data/login-data.ts`](test-data/login-data.ts):

| Role | Email | Password |
|------|-------|----------|
| Lead | dhineshkumar@vthink.co.in | welcome |
| Employee | Dhanapal@vthink.co.in | welcome |
| Admin | senthamizhselvi@vthink.co.in | welcome |

### Accessing Test Data

```typescript
import { loginCredentials, getCredentials, getAllRoles } from '../test-data/login-data';

// Get specific role credentials
const leadCredentials = loginCredentials.lead;

// Get credentials by role name
const credentials = getCredentials('admin');

// Get all available roles
const roles = getAllRoles();
```

## 🧩 Test Scenarios

### Positive Tests

1. **Login Page Verification**
   - Verify all login page elements are visible
   - Verify correct URL is loaded

2. **Login with Different Roles**
   - Lead Role login
   - Employee Role login
   - Admin Role login
   - Reusable login method verification

3. **Data-Driven Tests**
   - Same test with different credentials

4. **Post-Login Dashboard Verification**
   - User name display verification
   - Dashboard header visibility
   - Logout functionality

### Negative Tests

1. **Invalid Email**
   - Login with invalid email

2. **Invalid Password**
   - Login with invalid password

3. **Empty Fields**
   - Login with empty credentials
   - Login with empty email
   - Login with empty password

4. **UI Validation**
   - Placeholder text verification
   - Button text verification
   - Button state verification

## 🔧 Troubleshooting

### Issue: "Cannot find module '@playwright/test'"

**Solution**: Install dependencies
```bash
npm install
```

### Issue: "Browser not found"

**Solution**: Install Playwright browsers
```bash
npx playwright install
```

### Issue: Tests timing out

**Solution**: Increase timeout in [`playwright.config.ts`](playwright.config.ts):
```typescript
use: {
  actionTimeout: 20000,  // Increase from 10000
  navigationTimeout: 60000,  // Increase from 30000
}
```

### Issue: Locators not found

**Solution**: Update locators in [`pages/login.page.ts`](pages/login.page.ts) based on actual application HTML structure. Use Playwright's codegen tool to generate locators:
```bash
npx playwright codegen https://kraui-qa.vthinkglobal.com/
```

### Issue: Tests failing intermittently

**Solution**: Add retries in [`playwright.config.ts`](playwright.config.ts):
```typescript
retries: 2,  // Retry failed tests twice
```

## 🛠️ Development Tips

### Using Playwright Codegen

Generate locators and test code:
```bash
npx playwright codegen https://kraui-qa.vthinkglobal.com/
```

### Using Playwright Inspector

Debug tests step-by-step:
```bash
npx playwright test --debug
```

### Recording Tests

Record new tests:
```bash
npx playwright codegen --target=typescript
```

### Trace Viewer

View detailed trace of test execution:
```bash
npx playwright show-trace trace.zip
```

## 📝 Best Practices

1. **Use Page Object Model**: Keep page interactions separate from test logic
2. **Use Data-Driven Tests**: Separate test data from test logic
3. **Use Descriptive Test Names**: Make test names clear and specific
4. **Use Proper Locators**: Prefer stable locators (data-testid, id, aria-label)
5. **Use Async/Await**: Always await async operations
6. **Add Assertions**: Verify expected outcomes
7. **Handle Errors**: Add try-catch for critical operations
8. **Keep Tests Independent**: Each test should run independently
9. **Use Timeouts Wisely**: Set appropriate timeouts for different operations
10. **Document Code**: Add comments for complex logic

## 📞 Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review Playwright documentation: https://playwright.dev
3. Check the test reports for detailed error information

## 📄 License

ISC
