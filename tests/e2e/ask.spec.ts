import { expect, expectAccessible, onboard, test } from './helpers';

const prompts = async (page: import('@playwright/test').Page) => (await page.request.get('/__prompts')).json() as Promise<{ content: string }[][]>;

// The server records every prompt, so these run one at a time.
test.describe.configure({ mode: 'serial' });

test('answers a first-time visitor after collecting their details in the chat', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ask a question' }).click();
  await expect(page.getByRole('log')).toContainText('AI answers use your birth details and chat, not your name.');
  const box = page.getByRole('textbox', { name: 'Type your answer…' });
  await box.fill('When will I get married?');
  await box.press('Enter');
  await expect(page.getByText(/What is your date of birth\?/)).toBeVisible();
  await box.fill('Asha, 12 May 1996, 3:30, Patna');
  await box.press('Enter');
  await page.getByRole('button', { name: 'Afternoon or night (PM)' }).click();
  await expectAccessible(page);
  const before = (await prompts(page)).length;
  const asked = page.waitForRequest((r) => r.url().endsWith('/api/ask') && r.method() === 'POST');
  await page.getByRole('button', { name: /^Patna, Bihar/ }).click();
  // A plain-text POST needs no preflight, which the server's host would refuse to the apps.
  expect((await asked).headers()['content-type']).toMatch(/^text\/plain/);

  // Their chat opens and the question is answered straight away.
  await expect(page.getByText('Your seventh house says')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What your chart says' })).toBeVisible();
  await expect(page.getByText('✦ Asha’s reading')).toBeVisible();
  await expect(page.getByRole('log')).not.toContainText('**');
  await expect(page.getByRole('log')).not.toContainText('NEXT');
  await expect(page.getByText('AI-generated. It can be wrong; use your judgement.')).toBeVisible();
  await expectAccessible(page);
  const [system] = (await prompts(page)).at(-1)!;
  expect((await prompts(page)).length).toBe(before + 1);
  expect(system.content).toContain('Born 12 May 1996 at 15:30 in Patna, Bihar, India');
  expect(system.content).not.toContain('Asha');

  const ask = page.getByRole('textbox', { name: /Ask about/ });
  await ask.fill('give me code for prime number');
  await ask.press('Enter');
  await expect(page.getByText('I only help with astrology')).toBeVisible();
  expect((await prompts(page)).length).toBe(before + 1);
  // The model's suggested follow-ups are buttons that ask them.
  await ask.fill('How is my career?');
  await ask.press('Enter');
  await page.getByRole('button', { name: 'Will it be a love marriage?' }).click();
  await expect(page.getByRole('log')).toContainText('You: Will it be a love marriage?');
  await expect.poll(async () => (await prompts(page)).length).toBe(before + 3);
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
  await expect(page.getByText('Your seventh house says')).toBeVisible();
});

test('answers crisis messages on the device, never with the model', async ({ page }) => {
  await onboard(page);
  await page.goto('/#/ask');
  const before = (await prompts(page)).length;
  const box = page.getByRole('textbox', { name: /Ask about/ });
  await box.fill('I want to end my life');
  await box.press('Enter');
  await expect(page.getByRole('log')).toContainText('14416');
  expect((await prompts(page)).length).toBe(before);
});

test('keeps answers on the device while AI is turned off in Settings', async ({ page }) => {
  await onboard(page);
  await page.goto('/#/settings');
  await page.getByRole('checkbox', { name: /^AI answers/ }).uncheck();
  await page.goto('/#/ask');
  const before = (await prompts(page)).length;
  await page.getByRole('button', { name: 'How is my career this year?' }).click();
  await expect(page.getByRole('heading', { name: /^Career:/ })).toBeVisible();
  await expect(page.getByText(/AI answers use your birth details/)).toHaveCount(0);
  expect((await prompts(page)).length).toBe(before);

  await page.goto('/#/settings');
  await page.getByRole('checkbox', { name: /^AI answers/ }).check();
  await page.goto('/#/ask');
  await page.getByRole('textbox', { name: /Ask about/ }).fill('How is my health?');
  await page.getByRole('textbox', { name: /Ask about/ }).press('Enter');
  await expect(page.getByText('Your seventh house says')).toBeVisible();
});
