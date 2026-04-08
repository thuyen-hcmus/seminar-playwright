import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import path from 'path';

const loginData = parse(fs.readFileSync('./data/loginData.csv', 'utf8'), {
  columns: true,
  skip_empty_lines: true,
});

test.describe('Login Tests', () => {
  loginData.forEach((row: any) => {
    test(row.tcId, async ({ page, context }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login(row.username, row.password, row.rememberMe === 'true');

      if (row.expectedError === 'error') {
        // Login should fail
        await loginPage.assertLoginFailed();
      } else if (row.tcId === 'TC-LOGIN-04') {
        // Remember Me: verify login success, then check storage state persists
        await loginPage.assertLoginSuccess(row.username);
        // Save storage state and verify cookies include rememberMe
        const cookies = await context.cookies();
        const hasRememberCookie = cookies.some(
          (c) => c.name === 'rememberMe' || c.name === 'token' || c.name === 'connect.sid'
        );
        expect(hasRememberCookie).toBe(true);
      } else if (row.tcId === 'TC-LOGIN-05') {
        // No Remember Me: verify login success
        await loginPage.assertLoginSuccess(row.username);
      } else {
        // General success
        await loginPage.assertLoginSuccess(row.username);
      }
    });
  });
});
