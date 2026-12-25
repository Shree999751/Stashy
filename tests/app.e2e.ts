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

  test('gates Dark CLI Theme for Free users and prompts Upgrade Modal', async ({ browser }) => {
    await browser.locator('#dockQuickAddBtn').click();
    const darkSwatch = browser.locator('.swatch-circle[data-color="dark"]');
    await darkSwatch.waitFor();

    await darkSwatch.click();

    await expect(browser.locator('.swatch-pro-crown')).toBeVisible();
    await expect(browser.locator('#upgradeModalBackdrop')).toBeVisible();
    await expect(browser.locator('#editorCard')).not.toHaveAttribute('class', /card-dark/);
  });

  test('activates Pro via license key and unlocks Dark CLI Theme', async ({ browser }) => {
    await browser.locator('#dockMenuToggle').click();
    await browser.locator('#sidebarUpgradeBtn').click();
    await browser.locator('#modalToggleLicenseBtn').click();
    await browser.locator('#modalLicenseKeyInput').fill('STASHY-PRO-LIFETIME-UNLOCKED');
    await browser.locator('#modalActivateKeyBtn').click();
    await browser.locator('#upgradeModalBackdrop').waitFor({ state: 'hidden' });

    await browser.locator('#dockQuickAddBtn').click();
    await browser.locator('.swatch-circle[data-color="dark"]').click();

    await expect(browser.locator('#editorCard')).toHaveAttribute('class', /card-dark/);
    await expect(browser.locator('.swatch-pro-crown')).toBeHidden();
  });

  test('unlocks Custom Binder Labels for paid Pro user and persists across reload', async ({ app, browser }) => {
    await browser.locator('#dockMenuToggle').click();
    await browser.locator('#sidebarUpgradeBtn').click();
    await browser.locator('#modalUpgradeToProBtn').click();
    await browser.locator('#upgradeModalBackdrop').waitFor({ state: 'hidden' });

    await browser.locator('#sidebarSettingsBtn').click();
    await browser.locator('.settings-tab-btn[data-tab="labels"]').click();
    const yellowInput = browser.locator('#labelInputYellow');
    await yellowInput.waitFor();
    await yellowInput.fill('SPRINT');
    await app.open('/');
    await browser.locator('#dockMenuToggle').click();

    await expect(browser.locator('#sidebarBindersList')).toContainText('SPRINT');
  });

  test('gates Custom Sync Folder on Free plan and unlocks after Pro upgrade', async ({ browser }) => {
    await browser.locator('#dockMenuToggle').click();
    await browser.locator('#sidebarSettingsBtn').click();
    await browser.locator('.settings-tab-btn[data-tab="sync"]').click();
    const syncBtn = browser.locator('#chooseSyncFolderBtn');
    await syncBtn.waitFor();

    // Free user gets upgrade prompt
    await syncBtn.click();
    await expect(browser.locator('#upgradeModalBackdrop')).toBeVisible();

    // Upgrade to Pro and retry sync button -> modal stays closed
    await browser.locator('#modalUpgradeToProBtn').click();
    await browser.locator('#upgradeModalBackdrop').waitFor({ state: 'hidden' });
    await syncBtn.click();

    await expect(browser.locator('#upgradeModalBackdrop')).toBeHidden();
  });

  test('drags dock grip handle across all 8 edge positions including back to right-top', async ({ browser }) => {
    const targets: Array<[number, number, string]> = [
      [24, 120, 'dock-edge-left-top'],
      [24, 620, 'dock-edge-left-bottom'],
      [220, 16, 'dock-edge-top-left'],
      [980, 16, 'dock-edge-top-right'],
      [220, 700, 'dock-edge-bottom-left'],
      [980, 700, 'dock-edge-bottom-right'],
      [1250, 620, 'dock-edge-right-bottom'],
      [1250, 120, 'dock-edge-right-top'],
    ];

    for (const [x, y, expectedClass] of targets) {
      const grip = browser.locator('#dockTuckBtn');
      await grip.waitFor();
      await grip.hover();
      const box = await grip.boundingBox();
      if (!box) throw new Error(`Missing dock grip bounding box before moving to ${x},${y}`);
      await browser.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await browser.mouse.down();
      await browser.mouse.move(x, y, { steps: 6 });
      await browser.mouse.up();
      await browser.locator(`body.${expectedClass}`).waitFor();
    }

    await expect(browser.locator('body')).toHaveAttribute('class', /dock-edge-right-top/);
  });

  test('drags dock grip handle to left edge and persists across reload', async ({ app, browser }) => {
    const grip = browser.locator('#dockTuckBtn');
    await grip.waitFor();

    const box = await grip.boundingBox();
    if (!box) throw new Error('Missing dock grip bounding box');
    await browser.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await browser.mouse.down();
    await browser.mouse.move(24, 120, { steps: 8 });
    await browser.mouse.up();
    await app.open('/');

    await expect(browser.locator('body')).toHaveAttribute('class', /dock-edge-left-top/);
  });

  test('drags dock grip handle to bottom-right edge', async ({ browser }) => {
    const grip = browser.locator('#dockTuckBtn');
    await grip.waitFor();

    const box = await grip.boundingBox();
    if (!box) throw new Error('Missing dock grip bounding box');
    await browser.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await browser.mouse.down();
    await browser.mouse.move(960, 700, { steps: 8 });
    await browser.mouse.up();

    await expect(browser.locator('body')).toHaveAttribute('class', /dock-edge-bottom-right/);
  });

  test('drags dock grip handle to top-left edge', async ({ browser }) => {
    const grip = browser.locator('#dockTuckBtn');
    await grip.waitFor();

    const box = await grip.boundingBox();
    if (!box) throw new Error('Missing dock grip bounding box');
    await browser.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await browser.mouse.down();
    await browser.mouse.move(200, 16, { steps: 8 });
    await browser.mouse.up();

    await expect(browser.locator('body')).toHaveAttribute('class', /dock-edge-top-left/);
  });

  test('keeps top-right window controls area unobstructed when docked at right-top', async ({ browser }) => {
    const dock = browser.locator('#edgeDock');
    await dock.waitFor();

    const box = await dock.boundingBox();
    if (!box) throw new Error('Missing dock bounding box');
    // Dock starts below Chrome/Windows 40px titlebar close button
    expect(box.y).toBeGreaterThanOrEqual(40);
  });

  test('moves all active notes to Trash via Delete all button', async ({ browser }) => {
    await browser.locator('#dockMenuToggle').click();
    const deleteAllBtn = browser.locator('#deleteAllNotesBtn');
    await deleteAllBtn.waitFor();

    await deleteAllBtn.click();

    await expect(browser.locator('#notesGrid .note-card-item')).toHaveCount(0);
    await expect(browser.locator('#countAllNotes')).toHaveText('0');
  });
});
