import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

/** Every test fails on uncaught errors or console errors (including CSP violations). */
export const test = base.extend<{ errors: string[] }>({
  errors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await use(errors);
    expect(errors, 'console errors').toEqual([]);
  }, { auto: true }],
});

export { expect };

export async function onboard(page: Page, name = 'Asha', date = '1996-04-09', time = '14:20') {
  await page.goto('/');
  await page.getByRole('button', { name: 'Get started' }).click();
  await fillBirthForm(page, name, date, time);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: `Namaste, ${name}` })).toBeVisible();
}

export async function fillBirthForm(page: Page, name: string, date: string, time: string, place = 'Patna') {
  await page.getByLabel('Name', { exact: true }).fill(name);
  await page.getByLabel('Date of birth').fill(date);
  await page.getByLabel('Time of birth').fill(time);
  await page.getByRole('combobox', { name: 'Place of birth' }).fill(place);
  await page.getByRole('option', { name: new RegExp(`^${place},`) }).first().click();
}

export async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target).join(', ')})`)).toEqual([]);
}

/** Uses the tab bar on phones and the sidebar on desktop. */
export async function go(page: Page, name: string) {
  const nav = page.getByRole('navigation', { name: 'Main' }).filter({ visible: true });
  const link = nav.getByRole('link', { name, exact: true });
  if (await link.count()) await link.click();
  else {
    await nav.getByRole('link', { name: 'More', exact: true }).click();
    await page.getByRole('main').getByRole('link', { name }).click();
  }
}
