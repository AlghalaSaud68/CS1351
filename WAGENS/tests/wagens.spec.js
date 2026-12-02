
const { test, expect } = require('@playwright/test');

async function loginAsAdmin(page) {
  await page.goto('/');
  await page.locator('#username').fill('admin');
  await page.locator('#password').fill('admin123');
  await page.locator('[data-action="login"]').click();
  await expect(page.locator('#dashPage')).toBeVisible();
}

async function openAddTrainSection(page) {
  await page.locator(
    '.nav-btn[data-section="scheduleSection"]'
  ).click();
}

test('FT-01: Admin can log in successfully', async ({ page }) => {
  await loginAsAdmin(page);
});

test('FT-02: Empty train name should be rejected', async ({ page }) => {
  await loginAsAdmin(page);
  await openAddTrainSection(page);

  await page.locator('#train').fill('   ');

  await page.locator(
    '#scheduleSection [data-action="addTrain"]'
  ).click();

  await expect(page.locator('#output'))
    .toContainText('Enter train name!');
});

test('FT-03: Duplicate train name should be rejected', async ({ page }) => {
  await loginAsAdmin(page);
  await openAddTrainSection(page);

  await page.locator('#train').fill('Train A');

  await page.locator(
    '#scheduleSection [data-action="addTrain"]'
  ).click();

  await expect(page.locator('#output'))
    .toContainText('Train added with a default capacity of 100.');

  await page.locator('#train').fill('Train A');

  await page.locator(
    '#scheduleSection [data-action="addTrain"]'
  ).click();

  await expect(page.locator('#output'))
    .toContainText('Train already exists!');
});

test('FT-04: New train should be added successfully', async ({ page }) => {
  await loginAsAdmin(page);
  await openAddTrainSection(page);

  await page.locator('#train').fill('Train B');

  await page.locator(
    '#scheduleSection [data-action="addTrain"]'
  ).click();

  await expect(page.locator('#output'))
    .toContainText('Train added with a default capacity of 100.');

  const result = await page.evaluate(() => ({
    trains: JSON.parse(localStorage.getItem('trains') || '[]'),
    capacities: JSON.parse(localStorage.getItem('capacities') || '{}')
  }));

  expect(result.trains).toContain('Train B');
  expect(result.capacities['Train B']).toBe(100);
});
