import { expect, test } from '@playwright/test';

test('starts with an empty history', async ({ page, request }) => {
  expect(await (await request.get('/api/conversions')).json()).toEqual([]);
  await page.goto('/');
  await expect(page.getByText('No conversions yet.')).toBeVisible();
});

test('POST stores a conversion and GET returns it', async ({ request }) => {
  const response = await request.post('/api/conversions', { data: { km: '12.5' } });
  expect(response.status()).toBe(201);
  const created = await response.json();
  expect(created).toEqual({
    id: expect.any(Number),
    km: '12.5',
    miles: '7.77',
    createdAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT[\d:.]+Z$/),
  });
  expect((await (await request.get('/api/conversions')).json())[0]).toEqual(created);
});

test('POST rejects invalid input', async ({ request }) => {
  const headers = { 'Content-Type': 'application/json' };
  const before = await (await request.get('/api/conversions')).json();
  for (const body of ['{"km":"abc"}', '{"km":12.5}', '{"km":""}', '{}', 'null', '[]', '{broken', '']) {
    const response = await request.post('/api/conversions', { headers, data: Buffer.from(body) });
    expect(response.status(), body).toBe(400);
    expect(await response.json(), body).toEqual({ code: 'VALIDATION_ERROR', message: expect.any(String) });
  }
  expect(await (await request.get('/api/conversions')).json()).toEqual(before);
});

test('GET returns only the last 10, newest first', async ({ request }) => {
  for (let km = 1; km <= 12; km++) await request.post('/api/conversions', { data: { km: `${km}` } });
  const list: { km: string }[] = await (await request.get('/api/conversions')).json();
  expect(list.map((item) => item.km)).toEqual(['12', '11', '10', '9', '8', '7', '6', '5', '4', '3']);
});

test('the screen converts and remembers', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Kilometres').fill('42.2');
  await page.getByRole('button', { name: 'Convert' }).click();
  await expect(page.getByRole('status')).toHaveText('42.2 km = 26.22 miles');
  await expect(page.getByRole('listitem').first()).toContainText('42.2 km = 26.22 miles');

  await page.reload();
  await expect(page.getByRole('listitem')).toHaveCount(10);
  await expect(page.getByRole('listitem').first()).toContainText('42.2 km = 26.22 miles');
});

test('the screen explains invalid input', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Kilometres').fill('12,5');
  await page.getByLabel('Kilometres').press('Enter');
  await expect(page.getByRole('alert')).toContainText('for example 12.5');
  await expect(page.getByRole('status')).toBeEmpty();
});

test('the screen reports a failing server and recovers', async ({ page }) => {
  await page.route('**/api/conversions', (route) => route.fulfill({ status: 500 }));
  await page.goto('/');
  await expect(page.getByText('The history could not be loaded.')).toBeVisible();
  await page.getByLabel('Kilometres').fill('1');
  await page.getByRole('button', { name: 'Convert' }).click();
  await expect(page.getByText('The conversion could not be saved.')).toBeVisible();

  await page.unroute('**/api/conversions');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(10);
});
