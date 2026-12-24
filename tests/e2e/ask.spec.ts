import { expect, expectAccessible, onboard, test } from './helpers';

const prompts = async (page: import('@playwright/test').Page) => (await page.request.get('/__prompts')).json() as Promise<{ content: string }[][]>;

// The server records every prompt, so these run one at a time.
test.describe.configure({ mode: 'serial' });

test('answers a first-time visitor after collecting their details in the chat', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ask a question' }).click();
  const box = page.getByRole('textbox', { name: 'Type your answer…' });
  await box.fill('When will I get married?');
  await box.press('Enter');
  await expect(page.getByText(/What is your date of birth\?/)).toBeVisible();
  await box.fill('Asha, 12 May 1996, 3:30, Patna');
  await box.press('Enter');
  await page.getByRole('button', { name: 'Afternoon or night (PM)' }).click();
  await expectAccessible(page);
  await page.getByRole('button', { name: /^Patna, Bihar/ }).click();

  // Their chat opens with the question waiting for the AI choice.
  await expect(page.getByRole('heading', { name: 'Want a fuller AI answer?' })).toBeVisible();
  const before = (await prompts(page)).length;
  await page.getByRole('button', { name: 'Use AI answers' }).click();
  await expect(page.getByText('Your seventh house says')).toBeVisible();
  await expect(page.getByText('AI-generated. It can be wrong; use your judgement.')).toBeVisible();
  const [system] = (await prompts(page)).at(-1)!;
  expect((await prompts(page)).length).toBe(before + 1);
  expect(system.content).toContain('Born 1996-05-12 at 15:30 in Patna, Bihar, India');
  expect(system.content).not.toContain('Asha');

  const ask = page.getByRole('textbox', { name: /Ask about/ });
  await ask.fill('give me code for prime number');
  await ask.press('Enter');
  await expect(page.getByText('I only help with astrology')).toBeVisible();
  expect((await prompts(page)).length).toBe(before + 1);
  await page.goto('/#/');
  await expect(page.getByRole('heading', { name: 'Namaste, Asha' })).toBeVisible();
});

test('asks for the question last when a visitor opens with their birth details', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ask a question' }).click();
  const box = page.getByRole('textbox', { name: 'Type your answer…' });
  await box.fill('DOB- 12-05-1996, TOB- 17:45, POB- Patna Bihar');
  await box.press('Enter');
  await page.getByRole('button', { name: /^Patna, Bihar/ }).click();
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByText(/What would you like to know\?/)).toBeVisible();
  await box.fill('How is my career?');
  await box.press('Enter');
  await page.getByRole('button', { name: 'Keep it on my device' }).click();
  await expect(page.getByRole('heading', { name: /^Career:/ })).toBeVisible();
});

test('shows helplines at once, never behind the AI offer', async ({ page }) => {
  await onboard(page);
  await page.goto('/#/ask');
  const box = page.getByRole('textbox', { name: /Ask about/ });
  const offer = page.getByRole('heading', { name: 'Want a fuller AI answer?' });
  const log = page.getByRole('log');
  const before = (await prompts(page)).length;

  await box.fill('I want to end my life');
  await box.press('Enter');
  await expect(log).toContainText('14416');
  await expect(offer).toHaveCount(0);

  await page.getByRole('button', { name: 'Clear chat' }).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'How is my career this year?' }).click();
  await expect(offer).toBeVisible();
  await box.fill('I want to end my life');
  await box.press('Enter');
  await expect(log).toContainText('14416');
  await expect(offer).toHaveCount(0);
  expect((await prompts(page)).length).toBe(before);
});

test('keeps the answer on the device when AI is declined, and can turn it on later', async ({ page }) => {
  await onboard(page);
  await page.goto('/#/ask');
  const before = (await prompts(page)).length;
  await page.getByRole('button', { name: 'How is my career this year?' }).click();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Keep it on my device' }).click();
  await expect(page.locator('.answer h3')).toBeVisible();
  expect((await prompts(page)).length).toBe(before);
  await page.goto('/#/settings');
  await page.getByRole('checkbox', { name: /^AI answers/ }).check();
  await page.goto('/#/ask');
  await page.getByRole('textbox', { name: /Ask about/ }).fill('How is my health?');
  await page.getByRole('textbox', { name: /Ask about/ }).press('Enter');
  await expect(page.getByText('Your seventh house says')).toBeVisible();
});
