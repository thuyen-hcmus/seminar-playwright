import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { HomePage } from "../pages/HomePage";
import { parse } from "csv-parse/sync";
import * as fs from "fs";

const users = parse(fs.readFileSync("./data/users.csv", "utf8"), {
  columns: true,
  skip_empty_lines: true,
});

test.describe("Authorization Tests", () => {
  test("TC-AUTH-01: Add Comment when logged in", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const user = users.find((u: any) => u.role === "user");

    // Login first
    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await loginPage.assertLoginSuccess(user.username);

    // Navigate to articles page to test comment
    await homePage.goto();
    const commentText = `TC-AUTH-01 comment by ${user.username}`;
    await homePage.addComment(commentText);

    // Verify comment appears in the list
    const comments = await homePage.getComments();
    const found = comments.some((c) => c.includes(commentText));
    expect(found).toBe(true);
  });

  test("TC-AUTH-02: Add Comment when not logged in", async ({ page }) => {
    const homePage = new HomePage(page);

    // Go to articles page without logging in
    await homePage.goto();

    // Comment form should not be present, or submitting redirects to login
    const commentForm = page.locator("form[action='/comments']");
    const isFormVisible = await commentForm.isVisible();
    if (isFormVisible) {
      // If form is visible, try submitting and expect redirect to login
      await commentForm.locator("textarea").fill("Guest comment attempt");
      await page.locator("button[type='submit']").click();
      await expect(page).toHaveURL(/\/login/);
    } else {
      // Comment form is hidden for guests
      expect(isFormVisible).toBe(false);
    }
  });

  test("TC-AUTH-03: Comment displays username", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const user = users.find((u: any) => u.role === "user");

    // Login first
    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await loginPage.assertLoginSuccess(user.username);

    // Navigate to articles page
    await homePage.goto();
    const commentText = `TC-AUTH-03 comment ${Date.now()}`;
    await homePage.addComment(commentText);

    // Verify comment contains the username
    const commentItem = page
      .locator("ul.list-unstyled li")
      .filter({ hasText: commentText })
      .first();
    await expect(commentItem).toBeVisible();
    await expect(commentItem).toContainText(user.username);
  });

  test("TC-AUTH-04: Admin delete comment", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const admin = users.find((u: any) => u.role === "admin");
    const user = users.find((u: any) => u.role === "user");

    // First, login as regular user and add a comment to delete
    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await loginPage.assertLoginSuccess(user.username);

    await homePage.goto();
    const commentText = `TC-AUTH-04 delete target ${Date.now()}`;
    await homePage.addComment(commentText);

    // Logout and login as admin
    await loginPage.logout();
    //await loginPage.goto();
    await loginPage.login(admin.username, admin.password);
    await loginPage.assertLoginSuccess(admin.username);

    // Navigate to articles page and delete the comment
    await homePage.goto();
    await homePage.deleteComment(commentText);
  });

  test("TC-AUTH-05: Regular user cannot delete comment", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const user = users.find((u: any) => u.role === "user");

    // Login as regular user
    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await loginPage.assertLoginSuccess(user.username);

    // Navigate to articles page
    await homePage.goto();

    // Delete button should not be visible for regular user
    const deleteButtons = page.locator(".delete-comment");
    const count = await deleteButtons.count();
    expect(count).toBe(0);
  });

  test("TC-AUTH-06: Guest cannot delete comment", async ({ page }) => {
    const homePage = new HomePage(page);

    // Navigate to articles page without logging in
    await homePage.goto();

    // Delete button should not be visible for guests
    const deleteButtons = page.locator(".delete-comment");
    const count = await deleteButtons.count();
    expect(count).toBe(0);
  });
});
