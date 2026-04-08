import { Page, expect } from '@playwright/test';

export class HomePage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/articles/1');
  }

  async addComment(comment: string) {
    const commentElement = this.page.locator("form[action='/comments']");
    await commentElement.locator('textarea').fill(comment);
    await this.page.locator("button[type='submit']").click();
  }

  async getComments() {
    return this.page.locator('ul.list-unstyled li').allTextContents();
  }

  async deleteComment(content: string) {
    const commentItem = this.page
      .locator('ul.list-unstyled li')
      .filter({ hasText: content })
      .first();
    this.page.once('dialog', (dialog) => dialog.accept());
    await commentItem.locator('.delete-comment').click();
    await expect(
      this.page.locator('ul.list-unstyled li').filter({ hasText: content })
    ).toHaveCount(0);
  }

  async isDeleteButtonVisible(content: string) {
    const commentItem = this.page
      .locator('ul.list-unstyled li')
      .filter({ hasText: content })
      .first();
    return commentItem.locator('.delete-comment').isVisible();
  }

  async hasDeleteButtons() {
    return this.page.locator('.delete-comment').first().isVisible();
  }

  async getCommentUsernames() {
    return this.page.locator('ul.list-unstyled li').allTextContents();
  }
}
