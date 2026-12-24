import { fillBirthForm, expect, onboard, test } from './helpers';

// The server keeps every test's backups, so these run one at a time.
test.describe.configure({ mode: 'serial' });

const backups = async (page: import('@playwright/test').Page) => (await page.request.get('/__backups')).json() as Promise<number[]>;

test('backs up encrypted data, restores it on a new device and deletes it', async ({ page, browser }) => {
  await onboard(page);
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'Turn on backup' }).click();
  const code = (await page.locator('.code-box').textContent())!;
  await expect(page.getByRole('button', { name: 'Start backup' })).toBeDisabled();
  await page.getByText('I saved this code somewhere safe').click();
  await page.getByRole('button', { name: 'Start backup' }).click();
  await expect(page.getByText(/^Last backed up/)).toBeVisible();
  expect(await backups(page)).toEqual([expect.any(Number)]);
  const [first] = await backups(page);

  // A change is uploaded on its own a few seconds later.
  await page.goto('/#/profiles');
  await page.getByRole('button', { name: 'Add profile' }).click();
  await fillBirthForm(page, 'Meera', '2001-02-14', '09:05', 'Jaipur');
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await expect.poll(() => backups(page), { timeout: 20_000 }).toEqual([first + 1]);

  const other = await browser.newContext({ ...test.info().project.use, reducedMotion: 'reduce' });
  const phone = await other.newPage();
  await phone.goto('/');
  await phone.getByRole('button', { name: 'I already have a backup' }).click();
  await phone.getByLabel('Recovery code').fill('00000-00000-00000-00000');
  await phone.getByRole('button', { name: 'Find my backup' }).click();
  await expect(phone.getByRole('alert')).toHaveText('No backup found for this code.');
  await phone.getByLabel('Recovery code').fill(code.toLowerCase());
  await phone.getByRole('button', { name: 'Find my backup' }).click();
  await expect(phone.getByText(/with 2 profiles/)).toBeVisible();
  await phone.getByRole('button', { name: 'Restore to this device' }).click();
  await expect(phone.getByRole('heading', { name: 'Namaste, Asha' })).toBeVisible();
  await other.close();

  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'Delete all data' }).click();
  await expect(page.getByRole('dialog').getByText('Also delete my cloud backup')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete all data' }).click();
  await expect(page.getByRole('button', { name: 'Get started' })).toBeVisible();
  expect(await backups(page)).toEqual([]);
});

test('turning backup off deletes the cloud copy', async ({ page }) => {
  await onboard(page);
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'Turn on backup' }).click();
  await page.getByText('I saved this code somewhere safe').click();
  await page.getByRole('button', { name: 'Start backup' }).click();
  await expect(page.getByText(/^Last backed up/)).toBeVisible();
  await page.getByRole('button', { name: 'Delete cloud backup' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('button', { name: 'Turn on backup' })).toBeVisible();
  expect(await backups(page)).toEqual([]);
});
