import { Page, Locator, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Base Page class with common methods and utilities
 * All page objects should extend this class
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to a specific URL
   * @param url - The URL to navigate to (optional, uses baseURL if not provided)
   */
  async navigate(url?: string): Promise<void> {
    await this.page.goto(url || '/');
  }

  /**
   * Click on an element
   * @param locator - The element locator
   * @param timeout - Optional timeout in milliseconds
   */
  async click(locator: Locator, timeout?: number): Promise<void> {
    await locator.click({ timeout });
  }

  /**
   * Fill text into an input field
   * @param locator - The input field locator
   * @param text - The text to fill
   * @param timeout - Optional timeout in milliseconds
   */
  async fill(locator: Locator, text: string, timeout?: number): Promise<void> {
    await locator.fill(text, { timeout });
  }

  /**
   * Clear text from an input field
   * @param locator - The input field locator
   */
  async clear(locator: Locator): Promise<void> {
    await locator.clear();
  }

  /**
   * Get text from an element
   * @param locator - The element locator
   * @returns The text content of the element
   */
  async getText(locator: Locator): Promise<string> {
    return await locator.textContent() || '';
  }

  /**
   * Get the value of an input field
   * @param locator - The input field locator
   * @returns The value of the input field
   */
  async getValue(locator: Locator): Promise<string> {
    return await locator.inputValue();
  }

  /**
   * Check if an element is visible
   * @param locator - The element locator
   * @returns True if the element is visible, false otherwise
   */
  async isVisible(locator: Locator): Promise<boolean> {
    return await locator.isVisible();
  }

  /**
   * Wait for an element to be visible
   * @param locator - The element locator
   * @param timeout - Optional timeout in milliseconds
   */
  async waitForVisible(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Wait for an element to be hidden
   * @param locator - The element locator
   * @param timeout - Optional timeout in milliseconds
   */
  async waitForHidden(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ state: 'hidden', timeout });
  }

  /**
   * Wait for an element to be attached to the DOM
   * @param locator - The element locator
   * @param timeout - Optional timeout in milliseconds
   */
  async waitForAttached(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ state: 'attached', timeout });
  }

  /**
   * Wait for an element to be detached from the DOM
   * @param locator - The element locator
   * @param timeout - Optional timeout in milliseconds
   */
  async waitForDetached(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ state: 'detached', timeout });
  }

  /**
   * Check if an element is enabled
   * @param locator - The element locator
   * @returns True if the element is enabled, false otherwise
   */
  async isEnabled(locator: Locator): Promise<boolean> {
    return await locator.isEnabled();
  }

  /**
   * Check if an element is checked (for checkboxes/radio buttons)
   * @param locator - The element locator
   * @returns True if the element is checked, false otherwise
   */
  async isChecked(locator: Locator): Promise<boolean> {
    return await locator.isChecked();
  }

  /**
   * Select an option from a dropdown
   * @param locator - The dropdown locator
   * @param value - The value to select
   */
  async selectOption(locator: Locator, value: string): Promise<void> {
    await locator.selectOption(value);
  }

  /**
   * Hover over an element
   * @param locator - The element locator
   */
  async hover(locator: Locator): Promise<void> {
    await locator.hover();
  }

  /**
   * Take a screenshot
   * @param fileName - The name of screenshot file
   * @param fullPage - Whether to capture full page or just viewport
   * @returns The screenshot path
   */
  async takeScreenshot(fileName: string, fullPage: boolean = false): Promise<string> {
    this.ensureScreenshotsDirectory();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotPath = `screenshots/${fileName}_${timestamp}.png`;
    await this.page.screenshot({ path: screenshotPath, fullPage });
    return screenshotPath;
  }

  /**
   * Take a screenshot on test failure
   * @param testName - The name of the test
   * @returns The screenshot path
   */
  async takeScreenshotOnFailure(testName: string): Promise<string> {
    const sanitizedTestName = testName.replace(/\s+/g, '_').replace(/[^\w-]/g, '');
    // Clean up old screenshots for this test before taking new one
    this.cleanupOldScreenshots(sanitizedTestName);
    return await this.takeScreenshot(`FAILED_${sanitizedTestName}`, true);
  }

  /**
   * Take a screenshot on test success
   * @param testName - The name of the test
   * @returns The screenshot path
   */
  async takeScreenshotOnSuccess(testName: string): Promise<string> {
    const sanitizedTestName = testName.replace(/\s+/g, '_').replace(/[^\w-]/g, '');
    // Clean up old screenshots for this test before taking new one
    this.cleanupOldScreenshots(sanitizedTestName);
    return await this.takeScreenshot(`PASSED_${sanitizedTestName}`, true);
  }

  /**
   * Take a screenshot with custom prefix
   * @param prefix - The prefix for the screenshot filename
   * @param testName - The name of the test
   * @returns The screenshot path
   */
  async takeScreenshotWithPrefix(prefix: string, testName: string): Promise<string> {
    const sanitizedTestName = testName.replace(/\s+/g, '_').replace(/[^\w-]/g, '');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotPath = `screenshots/${prefix}_${sanitizedTestName}_${timestamp}.png`;
    await this.page.screenshot({ path: screenshotPath, fullPage: true });
    return screenshotPath;
  }

  /**
   * Ensure the screenshots directory exists
   */
  private ensureScreenshotsDirectory(): void {
    const screenshotsDir = path.join(process.cwd(), 'screenshots');
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }
  }

  /**
   * Clean up old screenshots, keeping only the most recent one for each test
   * @param testName - The name of the test to clean up screenshots for
   */
  private cleanupOldScreenshots(testName: string): void {
    const screenshotsDir = path.join(process.cwd(), 'screenshots');
    
    if (!fs.existsSync(screenshotsDir)) {
      return;
    }

    try {
      const files = fs.readdirSync(screenshotsDir);
      
      // Find all screenshots matching the test name pattern
      const testScreenshots = files.filter(file => {
        const sanitizedTestName = testName.replace(/\s+/g, '_').replace(/[^\w-]/g, '');
        // Match if filename starts with the sanitized test name
        return file.startsWith(`PASSED_${sanitizedTestName}`) || file.startsWith(`FAILED_${sanitizedTestName}`);
      });

      // Sort by modification time (newest first)
      testScreenshots.sort((a, b) => {
        const statA = fs.statSync(path.join(screenshotsDir, a));
        const statB = fs.statSync(path.join(screenshotsDir, b));
        return statB.mtimeMs - statA.mtimeMs;
      });

      // Keep only the most recent screenshot, delete others
      if (testScreenshots.length > 1) {
        for (let i = 1; i < testScreenshots.length; i++) {
          const filePath = path.join(screenshotsDir, testScreenshots[i]);
          fs.unlinkSync(filePath);
          console.log(`Deleted old screenshot: ${testScreenshots[i]}`);
        }
      }
    } catch (error) {
      console.log('Error cleaning up screenshots:', error);
    }
  }

  /**
   * Get the current page URL
   * @returns The current page URL
   */
  async getUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Get the page title
   * @returns The page title
   */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Reload the current page
   */
  async reload(): Promise<void> {
    await this.page.reload();
  }

  /**
   * Go back to the previous page
   */
  async goBack(): Promise<void> {
    await this.page.goBack();
  }

  /**
   * Go forward to the next page
   */
  async goForward(): Promise<void> {
    await this.page.goForward();
  }

  /**
   * Assert that an element is visible
   * @param locator - The element locator
   * @param message - Optional assertion message
   */
  async assertVisible(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeVisible();
  }

  /**
   * Assert that an element is hidden
   * @param locator - The element locator
   * @param message - Optional assertion message
   */
  async assertHidden(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeHidden();
  }

  /**
   * Assert that an element contains specific text
   * @param locator - The element locator
   * @param text - The expected text
   * @param message - Optional assertion message
   */
  async assertText(locator: Locator, text: string, message?: string): Promise<void> {
    await expect(locator, message).toContainText(text);
  }

  /**
   * Assert that an element has exact text
   * @param locator - The element locator
   * @param text - The expected exact text
   * @param message - Optional assertion message
   */
  async assertTextExact(locator: Locator, text: string, message?: string): Promise<void> {
    await expect(locator, message).toHaveText(text);
  }

  /**
   * Assert that an element has a specific attribute value
   * @param locator - The element locator
   * @param attribute - The attribute name
   * @param value - The expected attribute value
   * @param message - Optional assertion message
   */
  async assertAttribute(locator: Locator, attribute: string, value: string, message?: string): Promise<void> {
    await expect(locator, message).toHaveAttribute(attribute, value);
  }

  /**
   * Assert that the current URL contains a specific string
   * @param url - The expected URL string
   * @param message - Optional assertion message
   */
  async assertUrl(url: string, message?: string): Promise<void> {
    await expect(this.page, message).toHaveURL(url);
  }

  /**
   * Assert that page title contains a specific string
   * @param title - The expected title string
   * @param message - Optional assertion message
   */
  async assertTitle(title: string, message?: string): Promise<void> {
    await expect(this.page, message).toHaveTitle(title);
  }

  /**
   * Wait for a specified amount of time
   * @param milliseconds - The time to wait in milliseconds
   * Note: Use explicit waits sparingly and prefer Playwright's auto-waiting
   */
  async wait(milliseconds: number): Promise<void> {
    await this.page.waitForTimeout(milliseconds);
  }
}
