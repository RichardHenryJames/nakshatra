import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { _electron as electron } from '@playwright/test';
import { expect, fillBirthForm, test } from './helpers';

// Runs the real desktop shell (or the packaged .exe when NAKSHATRA_EXE is set) with a throwaway profile.
test('desktop app onboards, searches places offline, answers and persists', async () => {
  // It launches the desktop app twice, which is slow while other tests run.
  test.setTimeout(60_000);
  const userData = mkdtempSync(join(tmpdir(), 'nak-desktop-'));
  const executablePath = process.env.NAKSHATRA_EXE;
  const launch = () => electron.launch({
    executablePath,
    args: [...(executablePath ? [] : ['.']), `--user-data-dir=${userData}`],
  });
  const errors: string[] = [];

  let app = await launch();
  let page = await app.firstWindow();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  expect(page.url()).toMatch(/^app:\/\/nakshatra\//);
  await page.getByRole('button', { name: 'Get started' }).click();
  await fillBirthForm(page, 'Asha', '1996-04-09', '14:20');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Namaste, Asha' })).toBeVisible();
  // Keep this test off the network: with AI off, answers come from the device.
  await page.evaluate(() => { window.location.hash = '#/settings'; });
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  const ai = page.getByRole('checkbox', { name: /^AI answers/ });
  if (await ai.count()) await ai.uncheck();
  await page.getByRole('navigation', { name: 'Main' }).filter({ visible: true }).getByRole('link', { name: 'Ask' }).click();
  await page.getByRole('button', { name: 'How is my day today?' }).click();
  await expect(page.getByRole('log').getByRole('heading', { name: /^Today:/ })).toBeVisible();
  await page.getByRole('log').getByRole('button', { name: 'Copy' }).click();
  await expect(page.getByText('Copied')).toBeVisible();
  const sandboxed = await page.evaluate(() => typeof (window as unknown as { require?: unknown }).require === 'undefined');
  expect(sandboxed).toBe(true);
  // The year of sky events is computed in a background worker, which must load from app://.
  await page.getByRole('navigation', { name: 'Main' }).filter({ visible: true }).getByRole('link', { name: 'Live Sky' }).click();
  await expect(page.locator('.events li').first()).toBeVisible();
  const [worker] = page.workers();
  expect(worker?.url()).toMatch(/^app:\/\/nakshatra\/assets\/worker-/);
  expect(await worker.evaluate(() => typeof self.onmessage)).toBe('function');
  await app.close();

  app = await launch();
  page = await app.firstWindow();
  await expect(page.getByRole('heading', { name: 'Namaste, Asha' }).or(page.getByRole('log'))).toBeVisible();
  await app.close();

  expect(errors).toEqual([]);
  rmSync(userData, { recursive: true, force: true });
});
