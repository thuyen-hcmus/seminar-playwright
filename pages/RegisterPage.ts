import { Page, expect } from '@playwright/test';

export class RegisterPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/register');
  }

  async register(username: string, password: string) {
    await this.page.locator('#username').fill(username);
    await this.page.locator('#password').fill(password);
    await this.page.locator('#confirm_password').fill(password);
    await this.page.locator('#register').click();
  }

  async getErrorMessage() {
    return this.page.locator('.text-danger').textContent();
  }

  async assertRegisterSuccess() {
    const errorElement = this.page.locator('.text-danger');
    await expect(errorElement).toContainText('You have registered, now please login');
  }

  async getPasswordValidationMessage() {
    return this.page.locator('#password').evaluate(
      (el) => (el as HTMLInputElement).validationMessage
    );
  }

  async assertPasswordValidationError() {
    const message = await this.getPasswordValidationMessage();
    expect(message).toContain(
      'Password must contain at least one number and one uppercase and lowercase letter'
    );
  }
}
