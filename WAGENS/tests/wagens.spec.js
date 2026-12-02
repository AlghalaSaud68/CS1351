const { test, expect } = require('@playwright/test');

const successMessage =
  'Train added with a default capacity of 100.';

async function loginAsAdmin(page) {
  await page.goto('/');
  await page.locator('#username').fill('admin');
  await page.locator('#password').fill('admin123');
  await page.locator('[data-action="login"]').click();
  await expect(page.locator('#dashPage')).toBeVisible();
}

async function addTrain(page, trainName, expectedMessage) {
  await page.locator('#train').fill(trainName);

  await page.locator(
    '#scheduleSection [data-action="addTrain"]'
  ).click();

  await expect(page.locator('#output'))
    .toContainText(expectedMessage);
}

test('FT-01: Admin can log in successfully', async ({ page }) => {
  await loginAsAdmin(page);
});

test.describe('Add Train Functional Testing', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);

    await page.locator(
      '.nav-btn[data-section="scheduleSection"]'
    ).click();
  });

  test('FT-02: Empty train name should be rejected', async ({ page }) => {
    await addTrain(page, '   ', 'Enter train name!');
  });

  test('FT-03: Duplicate train name should be rejected', async ({ page }) => {
    await addTrain(page, 'Train A', successMessage);
    await addTrain(page, 'Train A', 'Train already exists!');
  });

  test('FT-04: New train should be added successfully', async ({ page }) => {
    await addTrain(page, 'Train B', successMessage);

    const result = await page.evaluate(() => ({
      trains: JSON.parse(
        localStorage.getItem('trains') || '[]'
      ),
      capacities: JSON.parse(
        localStorage.getItem('capacities') || '{}'
      )
    }));

    expect(result.trains).toContain('Train B');
    expect(result.capacities['Train B']).toBe(100);
  });

});