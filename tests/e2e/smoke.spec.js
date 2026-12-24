import { expect, test } from '@playwright/test';

test('build a regression from the sidebar', async ({ page }) => {
  await page.goto('lab/index.html?path=advertising-and-sales.ipynb');
  const sidebar = page.locator('#stats-lab-sidebar');
  const cells = page.locator('.jp-Notebook .jp-CodeCell');
  const outputs = page.locator('.jp-Notebook .jp-OutputArea-output');
  const open = name => sidebar.locator('summary', { hasText: name }).click();
  const form = name =>
    sidebar
      .locator('.sl-Action')
      .filter({ has: page.locator('summary', { hasText: name }) });
  const insert = name =>
    form(name).getByRole('button', { name: 'Insert code' }).click();

  await open('Data');
  await open('Read CSV');
  const read = form('Read CSV');

  // An empty form explains itself and adds nothing
  const before = await cells.count();
  await insert('Read CSV');
  await expect(read.getByText('Choose a file.')).toBeVisible();
  await expect(cells).toHaveCount(before);

  await read.getByLabel('File').selectOption('data/store_sales.csv');
  await read.getByLabel('Name for the DataFrame').fill('stores');
  await insert('Read CSV');
  await expect(cells).toHaveCount(before + 1);
  await expect(sidebar.getByText('Python is starting')).toBeHidden();
  // Inserted, not run
  await expect(outputs).toHaveCount(0);

  await page.keyboard.press('Shift+Enter');
  await expect(outputs.filter({ hasText: 'ad spend' })).toBeVisible();

  // The DataFrame reaches the dropdowns without adding cells or output
  await open('Models');
  await open('Linear regression');
  const model = form('Linear regression');
  await model.getByLabel('DataFrame').selectOption('stores');
  await expect(outputs).toHaveCount(1);

  await model.getByLabel('Outcome').selectOption('sales');
  await model.getByRole('checkbox', { name: 'ad spend (number, 9 missing)' }).check();
  await model.getByRole('checkbox', { name: 'región (text)' }).check();
  await insert('Linear regression');
  await page.keyboard.press('Shift+Enter');
  await expect(outputs.filter({ hasText: 'OLS Regression' })).toBeVisible();

  await open('Plots');
  await open('Scatter plot');
  const plot = form('Scatter plot');
  await plot.getByLabel('DataFrame').selectOption('stores');
  await plot.getByLabel('X axis', { exact: true }).selectOption('ad spend');
  await plot.getByLabel('Y axis', { exact: true }).selectOption('sales');
  await insert('Scatter plot');
  await page.keyboard.press('Shift+Enter');
  await expect(page.locator('.jp-OutputArea-output img')).toBeVisible();

  // Reading the variables does not make Out[n] run ahead of In [n]
  const prompt = text => page.locator('.jp-Notebook').getByText(text, { exact: true });
  await expect(prompt('[2]:').first()).toBeVisible();
  const numbers = await page
    .locator('.jp-Notebook .jp-OutputPrompt')
    .allTextContents();
  expect(numbers.filter(n => n.trim())).toEqual(['[1]:', '[2]:']);

  await page.screenshot({ path: test.info().outputPath('done.png') });
});

test('on a slow connection, the sidebar says when cells can run', async ({
  page
}) => {
  await page.route('**/*', async route => {
    await new Promise(resolve => setTimeout(resolve, 300));
    await route.continue().catch(() => {});
  });
  await page.goto('lab/index.html?path=advertising-and-sales.ipynb');
  const starting = page.getByText('Python is starting');
  await expect(starting).toBeVisible();
  await expect(starting).toBeHidden();

  await page.locator('.jp-Notebook .jp-CodeCell .cm-content').first().click();
  await page.keyboard.insertText('6 * 7');
  await page.keyboard.press('Shift+Enter');
  await expect(
    page.locator('.jp-Notebook .jp-OutputArea-output', { hasText: '42' })
  ).toBeVisible();
});
