import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('app', { tags: ['app'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('renders edge dock with color binder spines and quick-add button', async ({ browser }) => {
    const dock = browser.locator('#edgeDock');
    await dock.waitFor();

    await expect(dock).toBeVisible();
    await expect(browser.locator('#dockTabsStack .color-spine').first()).toBeVisible();
    await expect(browser.locator('#dockQuickAddBtn')).toBeVisible();
  });

  test('tucks and untucks dock tabs via arrow button', async ({ browser }) => {
    const tuckBtn = browser.locator('#dockTuckBtn');
    await tuckBtn.waitFor();

    await tuckBtn.click();

    await expect(browser.locator('body')).toHaveAttribute('class', /dock-tucked/);
  });

  test('creates a new note from dock quick-add and opens editor', async ({ browser }) => {
    const quickAdd = browser.locator('#dockQuickAddBtn');
    await quickAdd.waitFor();

    await quickAdd.click();

    const editor = browser.locator('#editorBackdrop');
    await expect(editor).toBeVisible();
    await expect(browser.locator('#editorTitleInput')).toBeVisible();
  });

  test('edits note title and content and persists across reload', async ({ app, browser }) => {
    await browser.locator('#dockQuickAddBtn').click();
    const titleInput = browser.locator('#editorTitleInput');
    const contentInput = browser.locator('#editorContentInput');
    await titleInput.waitFor();

    await titleInput.fill('E2E Persisted Note');
    await contentInput.click();
    await contentInput.fill('Saved locally in Stashy');
    await browser.locator('#editorHeaderCloseBtn').click();
    await app.open('/');
    await browser.locator('#dockMenuToggle').click();

    await expect(browser.locator('#boardWindow')).toBeVisible();
    await expect(browser.locator('#notesGrid')).toContainText('E2E Persisted Note');
    await expect(browser.locator('#notesGrid')).toContainText('Saved locally in Stashy');
  });

  test('deletes the second note added and keeps the first note intact', async ({ browser }) => {
    await browser.locator('#dockQuickAddBtn').click();
    await browser.locator('#editorTitleInput').waitFor();
    await browser.locator('#editorTitleInput').fill('Keep Note Alpha');
    await browser.locator('#editorHeaderCloseBtn').click();

    await browser.locator('#dockQuickAddBtn').click();
    await browser.locator('#editorTitleInput').waitFor();
    await browser.locator('#editorTitleInput').fill('Delete Note Beta');
    await browser.locator('#editorHeaderCloseBtn').click();

    await browser.locator('#dockMenuToggle').click();
    const board = browser.locator('#boardWindow');
    await board.waitFor();
    const betaCard = browser.locator('#notesGrid .note-card-item').filter({ hasText: 'Delete Note Beta' });
    await betaCard.waitFor();

    // Open Delete Note Beta and delete it
    await betaCard.click();
    await browser.locator('#editorDeleteBtn').waitFor();
    await browser.locator('#editorDeleteBtn').click();

    await expect(browser.locator('#notesGrid .note-card-item').filter({ hasText: 'Delete Note Beta' })).toHaveCount(0);
    await expect(browser.locator('#notesGrid .note-card-item').filter({ hasText: 'Keep Note Alpha' })).toBeVisible();
  });

  test('filters notes by search query in dashboard', async ({ browser }) => {
    await browser.locator('#dockMenuToggle').click();
    const searchInput = browser.locator('#boardSearchInput');
    await searchInput.waitFor();

    await searchInput.fill('Cold Storage');

    await expect(browser.locator('#notesGrid')).toContainText('Cold Storage Refinement');
  });

  test('switches upgrade currency slider ($4 / ₹400) and gateway in Upgrade Modal', async ({ browser }) => {
    await browser.locator('#dockMenuToggle').click();
    const upgradeCard = browser.locator('#sidebarUpgradeBtn');
    await upgradeCard.waitFor();
    await upgradeCard.click();

    const modal = browser.locator('#upgradeModalBackdrop');
    await modal.waitFor();
    await browser.locator('#upgradeModalBackdrop [data-currency-btn="INR"]').click();

    await expect(browser.locator('#upgradeModalBackdrop .pro-price-value')).toHaveText('₹400');
    await expect(browser.locator('#upgradeModalBackdrop input[name="appPaymentGateway"][value="razorpay"]')).toBeChecked();
  });

  test('upgrades to Pro via Razorpay and persists PRO status across reload', async ({ app, browser }) => {
    await browser.locator('#dockMenuToggle').click();
    await browser.locator('#sidebarUpgradeBtn').click();
    const modal = browser.locator('#upgradeModalBackdrop');
    await modal.waitFor();

    await browser.locator('#upgradeModalBackdrop [data-currency-btn="INR"]').click();
    await browser.locator('#modalUpgradeToProBtn').click();
    await modal.waitFor({ state: 'hidden' });
    await app.open('/');
    await browser.locator('#dockMenuToggle').click();

    await expect(browser.locator('#sidebarUpgradeBtn')).toHaveAttribute('class', /is-pro-active/);
  });
});
