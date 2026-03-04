import { ExcelReporter, TestResult } from '../utils/excel-reporter';

/**
 * Global Test Result Tracker for capturing and reporting test execution details
 * This is a singleton instance that can be shared across all test files
 * to generate a consolidated Excel report
 */
class GlobalTestResultTracker {
  private reporter: ExcelReporter;
  private currentTestName: string = '';
  private currentSuiteName: string = '';
  private startTime: Date = new Date();
  private currentBrowser: string = '';
  private testData: string = '';

  private constructor() {
    this.reporter = new ExcelReporter();
  }

  /**
   * Get the singleton instance
   */
  private static instance: GlobalTestResultTracker;

  static getInstance(): GlobalTestResultTracker {
    if (!GlobalTestResultTracker.instance) {
      GlobalTestResultTracker.instance = new GlobalTestResultTracker();
    }
    return GlobalTestResultTracker.instance;
  }

  /**
   * Start tracking a new test
   * @param testName - The name of the test
   * @param browser - The browser being used
   * @param testData - Test data used (optional)
   * @param suiteName - Test suite name (optional)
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
   * @param expectedOutput - Expected output
   * @param actualOutput - Actual output
   * @param status - Test status (Pass, Fail, or Skipped)
   * @param imageUrl - Screenshot path
   * @param errorMessage - Error message (if failed or skipped)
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

  /**
   * Record a skipped test
   * @param reason - Reason for skipping (optional)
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
      errorMessage: reason,
      suiteName: this.currentSuiteName
    };

    this.reporter.addResult(result);
  }

  /**
   * Generate the Excel report
   */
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

  /**
   * Get the current test name
   * @returns Current test name
   */
  getCurrentTestName(): string {
    return this.currentTestName;
  }

  /**
   * Get the current browser
   * @returns Current browser name
   */
  getCurrentBrowser(): string {
    return this.currentBrowser;
  }

  /**
   * Get the start time of the current test
   * @returns Test start time
   */
  getStartTime(): Date {
    return this.startTime;
  }

  /**
   * Clear all results (useful for fresh test runs)
   */
  clearResults(): void {
    this.reporter.clearResults();
  }
}

// Export the singleton instance
export const globalTestTracker = GlobalTestResultTracker.getInstance();
