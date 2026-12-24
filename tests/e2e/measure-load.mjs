// First-visit size and time of the published site, with an empty cache.
// Usage: node measure-load.mjs https://…/stats-lab/
import { chromium } from '@playwright/test';

const site = process.argv[2];
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();

let bytes = 0;
const sizes = [];
context.on('requestfinished', request =>
  sizes.push(
    request
      .sizes()
      .then(s => (bytes += s.responseBodySize))
      .catch(() => {})
  )
);

const start = Date.now();
const report = async step => {
  await Promise.all(sizes);
  const seconds = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`${step}: ${seconds} s, ${(bytes / 1e6).toFixed(1)} MB so far`);
};
const run = async (code, count) => {
  await page.keyboard.press('b');
  await page.keyboard.press('Enter');
  await page.keyboard.insertText(code);
  await page.keyboard.press('Shift+Enter');
  const prompts = page.locator('.jp-Notebook .jp-InputPrompt');
  try {
    await prompts
      .filter({ hasText: `[${count}]:` })
      .waitFor({ timeout: 60_000 });
  } catch (error) {
    console.log('Stuck. Prompts:', await prompts.allTextContents());
    throw error;
  }
};

await page.goto(`${site}lab/index.html?path=advertising-and-sales.ipynb`);
await page.locator('#stats-lab-sidebar .sl-Menu').first().waitFor();
await page.locator('.jp-Notebook .jp-Cell').first().click();
await page.keyboard.press('Escape');
await report('Page ready');
await run('1 + 1', 1);
await report('Python ready');
await run('import pandas as pd\npd.read_csv("data/store_sales.csv").head()', 2);
await report('CSV read (pandas)');
await run('import statsmodels.formula.api as smf', 3);
await report('statsmodels loaded');
await run('import seaborn as sns', 4);
await report('seaborn loaded');
await browser.close();
