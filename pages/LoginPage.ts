import { Page, expect } from "@playwright/test";

export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto("/login");
  }

  async login(username: string, password: string, rememberMe: boolean = false) {
    await this.page.locator("#username").fill(username);
    await this.page.locator("#password").fill(password);
    if (rememberMe) {
      await this.page.check("#checkbox");
    }
    await this.page.locator("#login").click();
  }

  async getErrorMessage() {
    return this.page.locator(".text-danger").textContent();
  }

  async assertLoginSuccess(username: string) {
    await expect(this.page.getByRole("link", { name: username })).toBeVisible();
  }

  async assertLoginFailed() {
    const errorElement = this.page.locator(".text-danger");
    await expect(errorElement).toContainText(
      /Username does not exist!|Incorrect Password/
    );
  }

  async logout() {
    await this.page.getByRole("link", { name: "Logout" }).click();
  }
}
