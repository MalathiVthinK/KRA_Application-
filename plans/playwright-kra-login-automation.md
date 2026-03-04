# Playwright Automation Plan for KRA Application Login Module

## Project Overview
Create a Playwright automation framework using TypeScript with Page Object Model (POM) structure for testing the KRA application login functionality.

## Project Structure
```
KRA1/
├── pages/
│   ├── base.page.ts          # Base page class with common methods
│   └── login.page.ts         # Login page object with locators and methods
├── test-data/
│   └── login-data.ts         # Test data for different user roles
├── tests/
│   └── login.spec.ts         # Test specifications for login functionality
├── playwright.config.ts      # Playwright configuration
├── package.json              # Project dependencies
├── tsconfig.json             # TypeScript configuration
├── .gitignore               # Git ignore file
└── README.md                # Setup and usage instructions
```

## Detailed Implementation Plan

### 1. Configuration Files

#### package.json
- Initialize Playwright project
- Add dependencies: @playwright/test, typescript, @types/node
- Add test scripts

#### playwright.config.ts
- Base URL: https://kraui-qa.vthinkglobal.com/
- Configure browsers (Chromium, Firefox, WebKit)
- Set timeout values
- Configure test reporter (HTML, JSON, or console)
- Set screenshot/video options for debugging

#### tsconfig.json
- Target ES2020
- Module: commonjs
- Strict mode enabled
- Path aliases for easy imports

### 2. Page Object Model Structure

#### base.page.ts (Optional but recommended)
- Common methods: waitForElement, clickElement, fillText, etc.
- Page initialization
- Common assertions

#### login.page.ts
**Locators:**
- Email input field
- Password input field
- Sign In button
- User name display on dashboard
- Error messages (if any)

**Methods:**
- `navigate()`: Navigate to login page
- `login(email: string, password: string)`: Reusable login method
- `getUserName()`: Get logged-in user name
- `isLoginSuccessful()`: Check if login is successful
- `getErrorMessage()`: Get error message if login fails

### 3. Test Data Management

#### login-data.ts
Export test data for three roles:
```typescript
export const loginCredentials = {
  lead: {
    email: 'dhineshkumar@vthink.co.in',
    password: 'welcome',
    role: 'Lead'
  },
  employee: {
    email: 'Dhanapal@vthink.co.in',
    password: 'welcome',
    role: 'Employee'
  },
  admin: {
    email: 'senthamizhselvi@vthink.co.in',
    password: 'welcome',
    role: 'Admin'
  }
};
```

### 4. Test Specifications

#### login.spec.ts
Test cases covering:
1. **Test 1: Lead Role Login**
   - Navigate to application
   - Enter Lead credentials
   - Click Sign In
   - Verify user name is displayed
   - Assert successful login

2. **Test 2: Employee Role Login**
   - Navigate to application
   - Enter Employee credentials
   - Click Sign In
   - Verify user name is displayed
   - Assert successful login

3. **Test 3: Admin Role Login**
   - Navigate to application
   - Enter Admin credentials
   - Click Sign In
   - Verify user name is displayed
   - Assert successful login

### 5. Best Practices to Follow

1. **Code Organization**
   - Separate concerns (pages, tests, data)
   - Use meaningful variable and method names
   - Follow TypeScript naming conventions

2. **Locators Strategy**
   - Use stable locators (data-testid, aria-label, id)
   - Avoid fragile locators (dynamic classes, xpath with indices)
   - Use Playwright's built-in locators (getByRole, getByText, getByPlaceholder)

3. **Async/Await**
   - Properly await all async operations
   - Use auto-waiting features of Playwright

4. **Assertions**
   - Use Playwright's expect API
   - Include descriptive assertion messages
   - Verify both positive and negative scenarios

5. **Error Handling**
   - Try-catch blocks for critical operations
   - Clear error messages for debugging

6. **Reusability**
   - Create reusable methods in page objects
   - Use test data files for easy maintenance

7. **Documentation**
   - Add comments for complex logic
   - Document public methods with JSDoc

## Expected Deliverables

1. **login.page.ts** - Complete page object with:
   - All required locators
   - Reusable login method
   - User name verification method
   - Proper TypeScript types

2. **login.spec.ts** - Test file with:
   - Three test cases for different roles
   - Proper test data usage
   - Assertions for login verification
   - Clear test descriptions

## Test Execution Flow

```mermaid
flowchart TD
    A[Start Test] --> B[Navigate to Base URL]
    B --> C[Enter Email]
    C --> D[Enter Password]
    D --> E[Click Sign In Button]
    E --> F{Login Successful?}
    F -->|Yes| G[Get User Name from Dashboard]
    G --> H[Verify User Name is Displayed]
    H --> I[Assert Login Success]
    I --> J[End Test]
    F -->|No| K[Capture Screenshot]
    K --> L[Log Error]
    L --> M[End Test]
```

## Notes
- The actual locators will be determined based on the application's HTML structure
- Additional assertions may be added after exploring the actual application
- The plan is flexible and can be adjusted based on actual application behavior
