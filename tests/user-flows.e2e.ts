import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('user-flows', { tags: ['app', 'user-flows'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('drags note anywhere on screen and persists custom position across reload', async ({ app, browser }) => {
    await browser.locator('#dockQuickAddBtn').click();
    const grip = browser.locator('#editorCard .editor-drag-grip');
    await grip.waitFor();

    const box = await grip.boundingBox();
    if (!box) throw new Error('Missing editor drag grip bounding box');
    await browser.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await browser.mouse.down();
    await browser.mouse.move(220, 150, { steps: 10 });
    await browser.mouse.up();
    await app.open('/');
    await browser.locator('#dockTabsStack .color-spine').first().click();

    const card = browser.locator('#editorCard');
    await expect(card).toHaveAttribute('class', /is-custom-positioned/);
    const movedBox = await card.boundingBox();
    expect(movedBox).not.toBeNull();
    expect(movedBox!.x).toBeLessThan(400);
  });

  test('unpinning a dragged note snaps it back to the dock rail', async ({ browser }) => {
    await browser.locator('#dockQuickAddBtn').click();
    const grip = browser.locator('#editorCard .editor-drag-grip');
    await grip.waitFor();
    const box = await grip.boundingBox();
    if (!box) throw new Error('Missing editor drag grip bounding box');
    await browser.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await browser.mouse.down();
    await browser.mouse.move(220, 150, { steps: 8 });
    await browser.mouse.up();
    await browser.locator('#editorCard.is-custom-positioned').waitFor();

    await browser.locator('#editorPinBtn').click();

    await expect(browser.locator('#editorCard')).not.toHaveAttribute('class', /is-custom-positioned/);
  });

  test('writes rich checklist item, toggles it, and uses Bold formatting', async ({ browser }) => {
    await browser.locator('#dockQuickAddBtn').click();
    const content = browser.locator('#editorContentInput');
    await content.waitFor();

    await browser.locator('.fmt-btn[data-action="format-checklist"]').click();
    await content.click();
    await content.fill('Ship release checklist');
    await browser.locator('.fmt-btn[data-action="format-bold"]').click();

    await expect(content).toContainText('Ship release checklist');
  });

  test('toggles compact note size mode via ↕ button', async ({ browser }) => {
    await browser.locator('#dockQuickAddBtn').click();
    const compactBtn = browser.locator('#editorCompactBtn');
    await compactBtn.waitFor();

    await compactBtn.click();

    await expect(browser.locator('#editorCard')).toHaveAttribute('class', /compact-mode/);
  });

  test('switches note color swatch to Green and updates editor card theme', async ({ browser }) => {
    await browser.locator('#dockQuickAddBtn').click();
    const greenSwatch = browser.locator('.swatch-circle[data-color="green"]');
    await greenSwatch.waitFor();

    await greenSwatch.click();

    await expect(browser.locator('#editorCard')).toHaveAttribute('class', /card-green/);
  });

  test('switches to List View and renders clean snippets without raw HTML tags', async ({ browser }) => {
    await browser.locator('#dockMenuToggle').click();
    const listBtn = browser.locator('#viewListBtn');
    await listBtn.waitFor();

    await listBtn.click();

    const list = browser.locator('#notesList');
    await expect(list).toBeVisible();
    await expect(list).not.toContainText('<div class=');
    await expect(list).not.toContainText('data-checked=');
  });

  test('filters notes by Work label in dashboard dropdown', async ({ browser }) => {
    await browser.locator('#dockMenuToggle').click();
    await browser.locator('#filterBtn').click();
    const redFilter = browser.locator('#filterMenu .dropdown-item[data-filter="red"]');
    await redFilter.waitFor();

    await redFilter.click();

    await expect(browser.locator('#notesGrid')).toContainText('SIH Problem Analysis');
  });

  test('archives a note and shows it in Archived view', async ({ browser }) => {
    await browser.locator('#dockMenuToggle').click();
    const cardArchive = browser.locator('#notesGrid .note-card-item:has-text("Cold Storage Refinement") .btn-archive');
    await cardArchive.waitFor();

    await cardArchive.click();
    await browser.locator('.nav-item[data-view="archived"]').click();

    await expect(browser.locator('#archivedNotesContainer')).toContainText('Cold Storage Refinement');
  });

  test('deletes a note to Trash and restores it back to All notes', async ({ browser }) => {
    await browser.locator('#dockMenuToggle').click();
    const cardDelete = browser.locator('#notesGrid .note-card-item:has-text("Cold Storage Refinement") .btn-delete');
    await cardDelete.waitFor();
    await cardDelete.click();

    await browser.locator('.nav-item[data-view="trash"]').click();
    const restoreBtn = browser.locator('#trashNotesContainer .note-card-item:has-text("Cold Storage Refinement") .btn-restore');
    await restoreBtn.waitFor();
    await restoreBtn.click();
    await browser.locator('.nav-item[data-view="all-notes"]').click();

    await expect(browser.locator('#notesGrid')).toContainText('Cold Storage Refinement');
  });

  test('changes editor font in Settings and persists across reload', async ({ app, browser }) => {
    await browser.locator('#dockMenuToggle').click();
    await browser.locator('#sidebarSettingsBtn').click();
    await browser.locator('.settings-tab-btn[data-tab="font"]').click();
    const monoCard = browser.locator('.font-choice-card[data-font="font-mono"]');
    await monoCard.waitFor();

    await monoCard.click();
    await app.open('/');

    await expect(browser.locator('body')).toHaveAttribute('class', /font-mono/);
  });
});
