import { test, expect } from '@playwright/test';

test.describe('Healthcare GraphRAG Benchmark Dashboard Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to the static dashboard
    await page.goto('/index.html');
  });

  test('Page structure and initial states load correctly', async ({ page }) => {
    // Assert title is correct
    await expect(page).toHaveTitle('AI Benchmark Dashboard');
    
    // Assert navbar items exist
    const logo = page.locator('.logo-text');
    await expect(logo).toBeVisible();
    await expect(logo).toHaveText('GraphRAG Benchmark');

    const dashboardLink = page.locator('a.nav-link[data-page="dashboard"]');
    const analyticsLink = page.locator('a.nav-link[data-page="analytics"]');
    await expect(dashboardLink).toBeVisible();
    await expect(analyticsLink).toBeVisible();

    // Verify pipeline cards exist
    await expect(page.locator('.llm-card')).toBeVisible();
    await expect(page.locator('.rag-card')).toBeVisible();
    await expect(page.locator('.graphrag-card')).toBeVisible();
  });

  test('Navbar navigation toggles between pages successfully', async ({ page }) => {
    const dashboardPage = page.locator('#dashboard-page');
    const analyticsPage = page.locator('#analytics-page');

    // Initially dashboard should be active and analytics hidden
    await expect(dashboardPage).toHaveClass(/active/);
    await expect(analyticsPage).not.toHaveClass(/active/);

    // Click on Analytics link
    await page.click('a.nav-link[data-page="analytics"]');

    // Now analytics should be active and dashboard hidden
    await expect(analyticsPage).toHaveClass(/active/);
    await expect(dashboardPage).not.toHaveClass(/active/);

    // Click back on Dashboard link
    await page.click('a.nav-link[data-page="dashboard"]');
    await expect(dashboardPage).toHaveClass(/active/);
    await expect(analyticsPage).not.toHaveClass(/active/);
  });

  test('LLM Baseline query flow and metrics display', async ({ page }) => {
    const query = 'Explain medical precautions for Diabetes';
    
    // Fill the LLM input
    const input = page.locator('.llm-card .query-input');
    await input.fill(query);
    
    // Click send
    const sendButton = page.locator('.llm-card .send-button');
    await sendButton.click();

    // Wait until send button is re-enabled, indicating API call has returned
    await expect(sendButton).toBeEnabled({ timeout: 15000 });

    // Wait for typewriter effect to write at least 50 characters
    const responseBodySelector = '.llm-card .response-body';
    await page.waitForFunction(
      (sel) => {
        const el = document.querySelector(sel);
        return el && el.innerText.trim().length > 50;
      },
      responseBodySelector,
      { timeout: 10000 }
    );
    
    // Check that some response text is displayed
    const responseBody = page.locator(responseBodySelector);
    const responseText = await responseBody.innerText();
    expect(responseText.length).toBeGreaterThan(50);
    // Ensure metrics are populated with numbers
    const promptTokens = page.locator('.llm-prompt');
    const completionTokens = page.locator('.llm-completion');
    const responseTime = page.locator('.llm-time');
    const judgePass = page.locator('.llm-judge');
    const bertScore = page.locator('.llm-bert');

    await expect(promptTokens).not.toHaveText('--');
    await expect(completionTokens).not.toHaveText('--');
    await expect(responseTime).not.toHaveText('--');
    await expect(judgePass).not.toHaveText('--');
    await expect(bertScore).not.toHaveText('--');
  });

  test('Basic RAG query flow and metrics display', async ({ page }) => {
    const query = 'What is the nursing care plan for Hypertension?';
    
    // Fill the Basic RAG input
    const input = page.locator('.rag-card .query-input');
    await input.fill(query);
    
    // Click send
    const sendButton = page.locator('.rag-card .send-button');
    await sendButton.click();

    // Wait until send button is re-enabled, indicating API call has returned
    await expect(sendButton).toBeEnabled({ timeout: 15000 });

    // Wait for typewriter effect to write at least 50 characters
    const responseBodySelector = '.rag-card .response-body';
    await page.waitForFunction(
      (sel) => {
        const el = document.querySelector(sel);
        return el && el.innerText.trim().length > 50;
      },
      responseBodySelector,
      { timeout: 10000 }
    );

    // Check that some response text is displayed
    const responseBody = page.locator(responseBodySelector);
    const responseText = await responseBody.innerText();
    expect(responseText.length).toBeGreaterThan(50);

    // Ensure metrics are populated
    await expect(page.locator('.rag-prompt')).not.toHaveText('--');
    await expect(page.locator('.rag-completion')).not.toHaveText('--');
    await expect(page.locator('.rag-time')).not.toHaveText('--');
    await expect(page.locator('.rag-judge')).not.toHaveText('--');
    await expect(page.locator('.rag-bert')).not.toHaveText('--');
  });

  test('GraphRAG query flow and metrics display', async ({ page }) => {
    const query = 'Is insulin safe for Patient 8222157?';
    
    // Fill the GraphRAG input
    const input = page.locator('.graphrag-card .query-input');
    await input.fill(query);
    
    // Click send
    const sendButton = page.locator('.graphrag-card .send-button');
    await sendButton.click();

    // Wait until send button is re-enabled, indicating API call has returned
    await expect(sendButton).toBeEnabled({ timeout: 15000 });

    // Wait for typewriter effect to write at least 50 characters
    const responseBodySelector = '.graphrag-card .response-body';
    await page.waitForFunction(
      (sel) => {
        const el = document.querySelector(sel);
        return el && el.innerText.trim().length > 50;
      },
      responseBodySelector,
      { timeout: 10000 }
    );

    // Check that some response text is displayed
    const responseBody = page.locator(responseBodySelector);
    const responseText = await responseBody.innerText();
    expect(responseText.length).toBeGreaterThan(50);

    // Ensure metrics are populated
    await expect(page.locator('.graph-prompt')).not.toHaveText('--');
    await expect(page.locator('.graph-completion')).not.toHaveText('--');
    await expect(page.locator('.graph-time')).not.toHaveText('--');
    await expect(page.locator('.graph-judge')).not.toHaveText('--');
    await expect(page.locator('.graph-bert')).not.toHaveText('--');
  });
});
