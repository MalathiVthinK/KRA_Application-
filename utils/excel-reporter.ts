import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Test result interface for Excel reporting
 */
export interface TestResult {
  testCase: string;
  executedTime: string;
  date: string;
  testdata: string;
  expectedOutput: string;
  actualOutput: string;
  status: 'Pass' | 'Fail' | 'Skipped';
  imageUrl: string;
  browser: string;
  duration: string;
  errorMessage: string;
  suiteName?: string;
}

/**
 * Excel Reporter class for generating test result reports
 */
export class ExcelReporter {
  private results: TestResult[] = [];
  private fileName: string;

  constructor(fileName: string = 'testrunstatus') {
    this.fileName = fileName;
    this.ensureReportsDirectory();
  }

  /**
   * Ensure the reports directory exists
   */
  private ensureReportsDirectory(): void {
    const reportsDir = path.join(process.cwd(), 'reports');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }
  }

  /**
   * Add a test result to the report
   * @param result - The test result to add
   */
  addResult(result: TestResult): void {
    this.results.push(result);
  }

  /**
   * Generate the Excel report file
   */
  async generateReport(): Promise<void> {
    if (this.results.length === 0) {
      console.log('No test results to report.');
      return;
    }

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

    const filePath = path.join(process.cwd(), 'reports', `${this.fileName}.xlsx`);
    XLSX.writeFile(workbook, filePath);
    console.log(`Excel report generated: ${filePath}`);
  }

  /**
   * Clear all results
   */
  clearResults(): void {
    this.results = [];
  }

  /**
   * Get all results
   * @returns Array of test results
   */
  getResults(): TestResult[] {
    return this.results;
  }

  /**
   * Get summary statistics
   * @returns Summary of test results
   */
  getSummary(): { total: number; passed: number; failed: number; skipped: number; passRate: string } {
    const total = this.results.length;
    const passed = this.results.filter(r => r.status === 'Pass').length;
    const failed = this.results.filter(r => r.status === 'Fail').length;
    const skipped = this.results.filter(r => r.status === 'Skipped').length;
    const passRate = total > 0 ? ((passed / total) * 100).toFixed(2) + '%' : '0%';

    return { total, passed, failed, skipped, passRate };
  }
}
