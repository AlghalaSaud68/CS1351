const { test, expect } = require('@playwright/test');

async function loginAsAdmin(page) {
  await page.goto('/');
  await page.locator('#username').fill('admin');
  await page.locator('#password').fill('admin123');
  await page.locator('[data-action="login"]').click();
  await expect(page.locator('#dashPage')).toBeVisible();
}

test.describe('WAGENS Automated Non-Functional Testing', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.locator('.nav-btn[data-section="scheduleSection"]').click();
  });

  test('NFT-01: Page load time should be under 2000ms', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/', { waitUntil: 'load' });
    const loadTime = Date.now() - startTime;

    console.log(`Page Load Time: ${loadTime} ms`);
    expect(loadTime).toBeLessThan(2000);
  });

  test('NFT-02: Adding a train should respond in under 500ms', async ({ page }) => {
    const trainInput = page.locator('#train');
    const addBtn = page.locator('#scheduleSection [data-action="addTrain"]');

    await trainInput.fill('TR-PERF-01');
    const startAction = Date.now();
    await addBtn.click();
    await expect(page.locator('#output')).toContainText('Train added with a default capacity of 100.');
    const responseTime = Date.now() - startAction;

    console.log(`Add Train Response Time: ${responseTime} ms`);
    expect(responseTime).toBeLessThan(500);
  });

  test('NFT-03: System handles 50 consecutive train additions without console errors', async ({ page }) => {
    const consoleErrors = [];
    page.on('pageerror', err => consoleErrors.push(err.message));

    const trainInput = page.locator('#train');
    const addBtn = page.locator('#scheduleSection [data-action="addTrain"]');

    for (let i = 1; i <= 50; i++) {
      await trainInput.fill(`TR-LOAD-${i}`);
      await addBtn.click();
    }

    expect(consoleErrors.length).toBe(0);
  });

  test('NFT-04: UI remains responsive without horizontal overflow on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    const hasHorizontalScroll = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });

    expect(hasHorizontalScroll).toBeFalsy();
  });

  test('NFT-05: Input field safely neutralizes script injection (XSS)', async ({ page }) => {
    let alertTriggered = false;
    page.on('dialog', async dialog => {
      alertTriggered = true;
      await dialog.dismiss();
    });

    const trainInput = page.locator('#train');
    const addBtn = page.locator('#scheduleSection [data-action="addTrain"]');

    await trainInput.fill('<script>alert("XSS")</script>');
    await addBtn.click();

    expect(alertTriggered).toBeFalsy();
  });

});