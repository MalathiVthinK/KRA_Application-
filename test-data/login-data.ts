/**
 * Test data for KRA application login tests
 * Contains credentials for different user roles
 */

export interface LoginCredentials {
  email: string;
  password: string;
  role: string;
  expectedUserName?: string; // Optional expected user name for verification
}

/**
 * Login credentials for different user roles
 * Password is common for all roles: welcome
 */
export const loginCredentials: Record<string, LoginCredentials> = {
  lead: {
    email: 'dhineshkumar@vthink.co.in',
    password: 'welcome',
    role: 'Lead',
    expectedUserName: 'dhinesh kumar' // Expected part of user name to verify
  },
  employee: {
    email: 'Dhanapal@vthink.co.in',
    password: 'welcome',
    role: 'Employee',
    expectedUserName: 'dhanapal' // Expected part of user name to verify
  },
  admin: {
    email: 'senthamizhselvi@vthink.co.in',
    password: 'welcome',
    role: 'Admin',
    expectedUserName: 'senthamizhselvi' // Expected part of user name to verify
  }
};

/**
 * Get credentials for a specific role
 * @param role - The role to get credentials for (lead, employee, admin)
 * @returns The login credentials for the specified role
 */
export function getCredentials(role: string): LoginCredentials {
  const credentials = loginCredentials[role.toLowerCase()];
  if (!credentials) {
    throw new Error(`Invalid role: ${role}. Valid roles are: lead, employee, admin`);
  }
  return credentials;
}

/**
 * Get all available roles
 * @returns Array of all role names
 */
export function getAllRoles(): string[] {
  return Object.keys(loginCredentials);
}

/**
 * Invalid credentials for negative testing
 */
export const invalidCredentials = {
  invalidEmail: {
    email: 'invalid@example.com',
    password: 'welcome',
    role: 'Invalid'
  },
  invalidPassword: {
    email: 'dhineshkumar@vthink.co.in',
    password: 'wrongpassword',
    role: 'Lead'
  },
  emptyFields: {
    email: '',
    password: '',
    role: 'Empty'
  }
};

/**
 * Test data for data-driven tests
 */
export const loginTestData = [
  {
    testName: 'Lead Role Login',
    ...loginCredentials.lead
  },
  {
    testName: 'Employee Role Login',
    ...loginCredentials.employee
  },
  {
    testName: 'Admin Role Login',
    ...loginCredentials.admin
  }
];
