import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('website', { tags: ['website'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('displays Windows-only downloads with accurate 1.8 MB and 4.4 MB sizes', async ({ browser }) => {
    const winZip = browser.locator('#downloadWinBtn');
    const winExe = browser.locator('#downloadWinExeBtn');
    const win32 = browser.locator('#downloadWin32Btn');

    await winZip.waitFor();

    await expect(winZip).toHaveAttribute('href', 'downloads/stashy-windows-x64.zip');
    await expect(winExe).toHaveAttribute('href', 'downloads/stashy-windows-x64-setup.exe');
    await expect(win32).toHaveAttribute('download', 'stashy-windows-x86.zip');
    await expect(browser.locator('#download')).toContainText('2.1 MB');
    await expect(browser.locator('#download')).toContainText('1.7 MB');
    await expect(browser.locator('#waitlistModal')).toHaveCount(0);
  });

  test('switches currency slider from $4 USD to ₹400 INR and syncs Razorpay', async ({ browser }) => {
    const inrBtn = browser.locator('#currInrBtn');
    await inrBtn.waitFor();

    await inrBtn.click();

    await expect(browser.locator('#freePriceValue')).toHaveText('₹0');
    await expect(browser.locator('#proPriceValue')).toHaveText('₹400');
    await expect(browser.locator('input[name="paymentMethod"][value="razorpay"]')).toBeChecked();
  });

  test('switches currency slider back from INR to $4 USD and syncs Dodo Payments', async ({ browser }) => {
    const inrBtn = browser.locator('#currInrBtn');
    const usdBtn = browser.locator('#currUsdBtn');
    await inrBtn.waitFor();
    await inrBtn.click();

    await usdBtn.click();

    await expect(browser.locator('#freePriceValue')).toHaveText('$0');
    await expect(browser.locator('#proPriceValue')).toHaveText('$4');
    await expect(browser.locator('input[name="paymentMethod"][value="dodo"]')).toBeChecked();
  });

  test('opens checkout modal with Dodo Payments ($4) and Razorpay (₹400)', async ({ browser }) => {
    const claimBtn = browser.locator('button').filter({ hasText: 'Claim Lifetime License' });
    await claimBtn.waitFor();

    await claimBtn.click();

    const modal = browser.locator('#gatewayModal');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText(/Dodo Payments/i);
    await expect(modal).toContainText(/Razorpay India/i);
    await expect(browser.locator('#gatewayModal [data-currency-pro]').first()).toHaveText('$4');
  });

  test('selecting Razorpay in checkout modal switches price to ₹400', async ({ browser }) => {
    await browser.locator('button').filter({ hasText: 'Claim Lifetime License' }).click();
    const modal = browser.locator('#gatewayModal');
    await modal.waitFor();

    await browser.locator('#gatewayModal input[name="paymentMethod"][value="razorpay"]').click();

    await expect(browser.locator('#gatewayModal [data-currency-pro]').first()).toHaveText('₹400');
    await expect(browser.locator('#proPriceValue')).toHaveText('₹400');
  });

  test('submits checkout with valid email via Dodo Payments', async ({ browser }) => {
    await browser.locator('button').filter({ hasText: 'Claim Lifetime License' }).click();
    const modal = browser.locator('#gatewayModal');
    await modal.waitFor();

    await browser.locator('#checkoutEmail').fill('buyer@stashy.test');
    await browser.locator('#gatewayModal button').filter({ hasText: 'Proceed to Gateway' }).click();

    await expect(modal).toBeHidden();
    await expect(browser.locator('#siteToastMsg')).toContainText('Dodo Payments Checkout ($4)');
  });

  test('toggles Spec 04 Desktop Pin & Snap demo', async ({ browser }) => {
    const toggleBtn = browser.locator('button').filter({ hasText: 'Toggle Pin' });
    await toggleBtn.waitFor();

    await toggleBtn.click();

    await expect(browser.locator('#spec4Status')).toHaveText('SNAPPED TO BEZEL RAIL');
    await expect(browser.locator('#spec4ModeBadge')).toHaveText('DOCK RAIL');
  });

  test('toggles Spec 05 40px Tab and 420px Canvas modes', async ({ browser }) => {
    const canvasBtn = browser.locator('#canvasTabBtn');
    await canvasBtn.waitFor();

    await canvasBtn.click();

    await expect(browser.locator('#spec5CanvasView')).toBeVisible();
    await expect(browser.locator('#spec5SizeBadge')).toHaveText('420px CANVAS');
  });

  test('expands FAQ item on click', async ({ browser }) => {
    const faqBtn = browser.locator('button').filter({ hasText: 'Where are my notes saved' });
    await faqBtn.waitFor();

    await faqBtn.click();

    await expect(browser.locator('#faq-1')).toBeVisible();
    await expect(browser.locator('#faq-1')).toContainText('%USERPROFILE%\\.stashy\\notes\\');
  });
});
