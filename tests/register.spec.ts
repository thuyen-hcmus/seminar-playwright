import { test, expect } from '@playwright/test';
import { RegisterPage } from '../pages/RegisterPage';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';

const registerData = parse(fs.readFileSync('./data/registerData.csv', 'utf8'), {
  columns: true,
  skip_empty_lines: true,
});

test.describe('Register Tests', () => {
  registerData.forEach((row: any) => {
    test(row.tcId, async ({ page }) => {
      const registerPage = new RegisterPage(page);
      await registerPage.goto();
      await registerPage.register(row.username, row.password);

      if (row.expectedError === 'invalid_password') {
        // Browser HTML5 validation message for invalid password
        await registerPage.assertPasswordValidationError();
      } else if (row.expectedError === 'empty_username') {
        // Username validation error — browser-native required field validation
        const message = await page.locator('#username').evaluate(
          (el) => (el as HTMLInputElement).validationMessage
        );
        expect(message).toBeTruthy();
      } else if (row.expectedError === 'duplicate_username') {
        // Duplicate username — server returns error in .text-danger
        await page.locator('.text-danger').waitFor({ state: 'visible' });
        const error = await registerPage.getErrorMessage();
        expect(error).toBeTruthy();
      } else {
        // Success case
        await registerPage.assertRegisterSuccess();
      }
    });
  });
});
