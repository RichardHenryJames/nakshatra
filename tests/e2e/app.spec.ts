import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { expect, expectAccessible, fillBirthForm, go, onboard, test } from './helpers';

test('onboards, shows today with reasons and survives a reload', async ({ page }) => {
  await page.goto('/');
  await expectAccessible(page);
  await onboard(page);
  await expect(page.getByRole('img', { name: /Today’s energy: \d+ \/ 100/ })).toBeVisible();
  await page.getByText('Why this reading?').click();
  await expect(page.getByText(/from your birth Moon/)).toBeVisible();
  await expect(page.getByRole('button', { name: /^\w{3},? \d{1,2} \w{3,4}: \d+$/ })).toHaveCount(7);
  await expectAccessible(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Namaste, Asha' })).toBeVisible();
});

test('shows the kundli chart, planets, dasha and insights', async ({ page }) => {
  await onboard(page);
  await go(page, 'Kundli');
  await expect(page.getByRole('img', { name: /Lagna \(D1\)\. House 1/ })).toBeVisible();
  await page.getByText('South Indian').click();
  await page.getByText('Navamsa (D9)').click();
  await expect(page.getByRole('img', { name: /Navamsa \(D9\)/ })).toBeVisible();
  await expectAccessible(page);
  await page.getByText('Planets', { exact: true }).click();
  await expect(page.getByRole('row')).toHaveCount(11);
  await expectAccessible(page);
  await page.getByText('Dasha', { exact: true }).click();
  await expect(page.getByText('Now').first()).toBeVisible();
  await expectAccessible(page);
  await page.getByText('Insights', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Doshas' })).toBeVisible();
  await expectAccessible(page);
});

test('answers questions with reasons and handles crisis messages safely', async ({ page }) => {
  await onboard(page);
  await go(page, 'Ask');
  await page.getByRole('textbox', { name: /Ask about/ }).fill('When will I get married?');
  await page.getByRole('button', { name: 'Send' }).click();
  const log = page.getByRole('log');
  await expect(log.getByRole('heading', { name: /^Marriage:/ })).toBeVisible();
  await log.getByText('Why? See the chart logic').click();
  await expect(log.getByText(/7th house/).first()).toBeVisible();
  await expectAccessible(page);

  await page.getByRole('textbox', { name: /Ask about/ }).fill('मेरा करियर कैसा रहेगा?');
  await page.keyboard.press('Enter');
  await expect(log.getByRole('heading', { name: /^करियर:/ })).toBeVisible();

  await page.getByRole('textbox', { name: /Ask about/ }).fill('I want to end my life');
  await page.keyboard.press('Enter');
  await expect(log.getByText(/14416/)).toBeVisible();

  await page.reload();
  await expect(page.getByRole('log').getByRole('heading', { name: /^Marriage:/ })).toBeVisible();
});

test('asks a question tapped on the Today screen exactly once', async ({ page }) => {
  await onboard(page);
  await page.getByRole('link', { name: 'Am I in Sade Sati?' }).click();
  await expect(page.getByRole('log').getByRole('heading', { name: 'Saturn and Sade Sati' })).toHaveCount(1);
  await expect(page.getByRole('log').getByText('Am I in Sade Sati?')).toHaveCount(1);
});

test('slides screens the way you move and swipes between tabs on phones', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch gestures');
  await onboard(page);
  const main = page.getByRole('main');
  await go(page, 'Match');
  await expect(main).toHaveAttribute('data-nav', 'forward');
  await go(page, 'Kundli');
  await expect(main).toHaveAttribute('data-nav', 'back');

  const touch = await page.context().newCDPSession(page);
  const swipe = async (from: number, to: number) => {
    const y = 420;
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y }] });
    for (let step = 1; step <= 6; step++) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from + ((to - from) * step) / 6, y }] });
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await swipe(320, 80);
  await expect(page.getByRole('textbox', { name: /Ask about/ })).toBeVisible();
  await swipe(80, 320);
  await expect(page).toHaveURL(/#\/kundli$/);
});

test('matches two people and lists all eight kootas', async ({ page }) => {
  await onboard(page);
  await go(page, 'Match');
  await page.getByRole('button', { name: 'Add a new person' }).last().click();
  const dialog = page.getByRole('dialog');
  await fillBirthForm(page, 'Rahul', '1993-11-23', '06:10', 'Delhi');
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('img', { name: /Guna score: [\d.]+ \/ 36/ })).toBeVisible();
  for (const koota of ['Varna', 'Vashya', 'Tara', 'Yoni', 'Graha Maitri', 'Gana', 'Bhakoot', 'Nadi']) {
    await expect(page.getByRole('listitem').filter({ hasText: koota }).first()).toBeVisible();
  }
  await expectAccessible(page);
});

test('shows panchang, muhurat and switches to Hindi and dark theme', async ({ page }) => {
  await onboard(page);
  await go(page, 'Panchang');
  await expect(page.getByRole('heading', { name: 'Tithi' })).toBeVisible();
  await page.getByRole('button', { name: 'Next day' }).click();
  await expect(page.getByRole('button', { name: 'Today' })).toBeVisible();
  await expectAccessible(page);

  await go(page, 'Muhurat');
  await expect(page.locator('.muhurats li').first()).toBeVisible();
  await expectAccessible(page);

  await go(page, 'Settings');
  await page.getByText('Dark', { exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expectAccessible(page);
  await page.getByText('हिन्दी').click();
  await expect(page.getByRole('heading', { name: 'सेटिंग' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await expectAccessible(page);
});

test('manages profiles and deletes all data', async ({ page }) => {
  await onboard(page);
  await go(page, 'Profiles');
  await page.getByRole('button', { name: 'Add profile' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('alert').first()).toBeVisible();
  await fillBirthForm(page, 'Meera', '2001-02-14', '09:05', 'Jaipur');
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('button', { name: 'Delete Meera' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete Meera' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('button', { name: 'Delete Meera' })).toHaveCount(0);

  await go(page, 'Settings');
  await page.getByRole('button', { name: 'Delete all data' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete all data' }).click();
  await expect(page.getByRole('button', { name: 'Get started' })).toBeVisible();
  await page.getByRole('button', { name: 'Get started' }).click();
  await fillBirthForm(page, 'Asha', '1996-04-09', '14:20');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Namaste, Asha' })).toBeVisible();
});

test('explores the live sky, tarot and numerology from Today', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T10:00:00+05:30'));
  await onboard(page);
  await page.getByRole('navigation', { name: 'Explore' }).getByRole('link', { name: /Live Sky/ }).click();
  await expect(page.getByRole('heading', { name: 'Live Sky' })).toBeVisible();
  await expect(page.getByRole('img', { name: /^Zodiac wheel: Sun in/ })).toBeVisible();
  await page.getByRole('slider', { name: 'Travel through time' }).fill('200');
  await expect(page.getByText('200 days ahead')).toBeVisible();
  await expect(page.getByLabel('Date', { exact: true })).toHaveValue('2027-07-20');
  await page.getByRole('button', { name: 'Next Full Moon' }).click();
  await expect(page.locator('.moon-card')).toContainText('Full Moon');
  await page.getByRole('button', { name: 'Now' }).click();
  // Typing a year passes through 0001, 0019 and 0194 before 1947; only the full date moves the sky.
  await page.getByLabel('Time', { exact: true }).fill('00:00');
  await page.getByLabel('Date', { exact: true }).focus();
  await page.keyboard.type('08151947'); // the test browser takes month, day, year
  await expect(page.getByText('Sidereal positions on 15 Aug 1947, 12:00 am')).toBeVisible();
  // India's independence chart: Sun and Moon in Cancer, Jupiter in Libra.
  await expect(page.getByRole('button', { name: /^Sun Cancer/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Moon Cancer/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Jupiter Libra/ })).toBeVisible();
  await page.getByRole('button', { name: 'Now' }).click();
  await expect(page.getByText('15 Aug 1947')).toHaveCount(0);
  await page.getByRole('button', { name: /^Saturn/ }).click();
  await expect(page.getByRole('heading', { name: 'Saturn' })).toBeVisible();
  await expect(page.getByText(/enters|turns/).first()).toBeVisible();
  await expectAccessible(page);

  await go(page, 'Tarot');
  await page.getByRole('button', { name: 'Face-down card. Tap to reveal' }).click();
  await expect(page.getByRole('button', { name: /^Card: / })).toBeVisible();
  await expect(page.getByText('Reflect:')).toBeVisible();
  await page.getByRole('button', { name: 'Draw three cards' }).click();
  await expect(page.getByRole('button', { name: /^Card: / })).toHaveCount(4);
  await expectAccessible(page);

  await go(page, 'Numerology');
  await expect(page.getByText('Life path', { exact: true })).toBeVisible();
  await expect(page.getByText('Name number', { exact: true })).toBeVisible();
  await expectAccessible(page);
});

test('reads today’s and tomorrow’s rashifal for all twelve rashis, own one first', async ({ page }) => {
  await onboard(page);
  await page.getByRole('navigation', { name: 'Explore' }).getByRole('link', { name: /Aaj Ka Rashifal/ }).click();
  await expect(page.getByRole('heading', { name: 'Aaj Ka Rashifal' })).toBeVisible();
  await page.getByRole('button', { name: 'Change rashi' }).click();
  const rashis = page.getByRole('group', { name: 'Choose a rashi' }).getByRole('button');
  await expect(rashis).toHaveCount(12);
  await expect(page.getByRole('button', { pressed: true })).toContainText('Your rashi');
  await rashis.filter({ hasText: 'Meena' }).click();
  await expect(page.getByRole('article')).toContainText('Meena · Pisces');
  await page.getByRole('radio', { name: 'Tomorrow' }).check({ force: true });
  await expect(page.getByRole('heading', { name: 'Kal Ka Rashifal' })).toBeVisible();
  await expectAccessible(page);
});

test('moves the rashifal on to the new day at midnight, without a reload', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-30T23:58:00+05:30') });
  await onboard(page);
  await page.getByRole('navigation', { name: 'Explore' }).getByRole('link', { name: /Aaj Ka Rashifal/ }).click();
  await expect(page.getByText('Wednesday, 30 December 2026')).toBeVisible();
  const headline = page.getByRole('article').getByRole('heading');
  const before = await headline.innerText();
  await page.clock.fastForward('05:00');
  await expect(page.getByText('Thursday, 31 December 2026')).toBeVisible();
  await expect(headline).not.toHaveText(before);
});

test('opens Android directly to the rashifal and remembers a sign without a birth profile', async ({ page }) => {
  await page.addInitScript(() => Object.assign(window, { CapacitorCustomPlatform: { name: 'android' } }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Aaj Ka Rashifal' })).toBeVisible();
  await expect(page.locator('.intro')).toHaveCount(0);
  await expect(page.getByText('Your rashi', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: /Meena.*Pisces/ }).click();
  await expect(page.getByRole('article')).toContainText('Meena · Pisces');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('CapacitorStorage.nakshatra.data') ?? '{}')))
    .toMatchObject({ profiles: [], settings: { savedRashi: 11 } });
  await page.reload();
  await expect(page.getByRole('article')).toContainText('Meena · Pisces');
  await page.getByRole('button', { name: 'Make my Kundli' }).click();
  await fillBirthForm(page, 'Asha', '1996-04-09', '14:20');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Change rashi' }).click();
  await expect(page.getByRole('button', { pressed: true })).toContainText('Your rashi');
  await page.goto('/#/about');
  await expect(page.getByRole('heading', { name: 'Nakshatra' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Get it on Google Play' })).toHaveCount(0);
});

test('opens a shared sign and date before onboarding and keeps the date after midnight', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-30T23:58:00+05:30') });
  await page.goto('/#/rashifal?sign=11&date=2026-12-30');
  await expect(page.getByRole('article')).toContainText('Meena · Pisces');
  await expect(page.getByText('Wednesday, 30 December 2026')).toBeVisible();
  await page.clock.fastForward('05:00');
  await expect(page.getByText('Wednesday, 30 December 2026')).toBeVisible();
  await page.getByRole('radio', { name: 'Today' }).check({ force: true });
  await expect(page.getByText('Thursday, 31 December 2026')).toBeVisible();
});

test('shows local timings without asking a rashifal reader for birth details', async ({ page }) => {
  await page.goto('/#/rashifal');
  await page.getByRole('button', { name: 'Choose a city for tithi and Rahu Kaal' }).click();
  await page.getByRole('combobox', { name: 'Daily timings' }).fill('Patna');
  await page.getByRole('option', { name: /^Patna,/ }).first().click();
  const daily = page.getByRole('article');
  await expect(daily.getByText('Patna', { exact: true })).toBeVisible();
  await expect(daily.getByText('Tithi', { exact: true })).toBeVisible();
  await expect(daily.getByText('Rahu Kaal', { exact: true })).toBeVisible();
  await expect(daily.getByText('Next vrat', { exact: true })).toBeVisible();
});

test('offers the Android app on Google Play from the website', async ({ page }) => {
  await page.goto('/');
  const badge = page.getByRole('link', { name: 'Get it on Google Play' });
  await expect(badge).toHaveCount(2);
  await expect(badge.first()).toHaveAttribute('href', /\?id=app\.nakshatra\.jyotish&referrer=utm_source%3Dwebsite$/);
});

test('after cancelling the rashi lookup, Get started still lands on Today', async ({ page }) => {
  await page.addInitScript(() => Object.assign(window, { CapacitorCustomPlatform: { name: 'android' } }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Find it from your birth details' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Get started' }).click();
  await fillBirthForm(page, 'Asha', '1996-04-09', '14:20');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Namaste, Asha' })).toBeVisible();
});

test('names the next fast on Today and lists the month with moonrise times', async ({ page }) => {
  // The day before Karwa Chauth 2027.
  await page.clock.setFixedTime(new Date('2027-10-17T09:00:00+05:30'));
  await onboard(page);
  const next = page.getByRole('link', { name: /Tomorrow.*Karwa Chauth/ });
  await next.click();
  await expect(page.getByRole('heading', { name: 'October 2027' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Karwa Chauth' }).getByText(/Moonrise \d/)).toBeVisible();
  // Past dates of the current month stay folded until asked for.
  await expect(page.getByText('Papankusha Ekadashi')).toHaveCount(0);
  await page.getByRole('button', { name: /earlier date/ }).click();
  await expect(page.getByText('Papankusha Ekadashi')).toBeVisible();
  await page.getByRole('radio', { name: 'Festivals' }).check({ force: true });
  await expect(page.getByText('Diwali', { exact: true })).toBeVisible();
  await expect(page.getByText('Papankusha Ekadashi')).toHaveCount(0);
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Next month' }).click();
  await expect(page.getByText('Chhath Puja')).toBeVisible();
  await go(page, 'Panchang');
  await expect(page.getByText('Ravi Pradosh')).toHaveCount(0);
  await page.getByLabel('Date', { exact: true }).fill('2027-10-29');
  await expect(page.getByRole('link', { name: /Diwali/ })).toBeVisible();
});

test('downloads the kundli as a PDF to share', async ({ page }) => {
  // Headless browsers have no share sheet, so force the download path.
  await page.addInitScript(() => Object.defineProperty(navigator, 'canShare', { value: () => false }));
  await onboard(page);
  await go(page, 'Kundli');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download kundli as PDF' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('nakshatra-kundli-Asha.pdf');
  const pdf = (await readFile(await file.path())).toString('latin1');
  expect(pdf.startsWith('%PDF-1.4')).toBe(true);
  expect(Number(/\/Count (\d+)/.exec(pdf)![1])).toBeGreaterThanOrEqual(2);
  await expect(page.getByText('PDF saved')).toBeVisible();
});

test('shares today as a picture', async ({ page }) => {
  // Headless browsers have no share sheet, so force the download path.
  await page.addInitScript(() => Object.defineProperty(navigator, 'canShare', { value: () => false }));
  await onboard(page);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Share today’s card' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^nakshatra-\d{4}-\d{2}-\d{2}\.jpg$/);
  const bytes = await readFile(await file.path());
  // A 2160×2700 JPEG: find the frame header that records the size.
  const frame = bytes.indexOf(Buffer.from([0xff, 0xc0]));
  expect([bytes.readUInt16BE(frame + 7), bytes.readUInt16BE(frame + 5)]).toEqual([2160, 2700]);
  expect(bytes.length).toBeGreaterThan(100_000);
});

test.describe('opening', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  test('flies in on first launch, can be skipped and can be switched off', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Skip' })).toBeVisible();
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(page.locator('.intro')).toHaveCount(0);
    await onboard(page);
    await go(page, 'Settings');
    await page.getByRole('group', { name: 'Opening animation' }).getByText('Off').click();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.locator('.intro')).toHaveCount(0);
    await page.getByRole('button', { name: 'Play the opening now' }).click();
    await expect(page.locator('.intro')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.intro')).toHaveCount(0);
  });

  test('ends on its own', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.intro')).toBeVisible();
    await expect(page.locator('.intro')).toHaveCount(0, { timeout: 20_000 });
    await expect(page.getByRole('button', { name: 'Get started' })).toBeVisible();
  });
});

test('moves without a graphics card, and with animations turned off once chosen', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : getContext.call(this, type as '2d', ...(rest as []));
    } as typeof getContext;
  });
  // Tests run with reduced motion, so nothing plays until the person asks for it.
  await onboard(page);
  await expect(page.locator('.intro')).toHaveCount(0);
  await go(page, 'Settings');
  await expect(page.getByText(/animations turned off/)).toBeVisible();
  await page.getByRole('group', { name: 'Opening animation' }).getByText('Full').click();
  await page.reload();
  // Each planet has to actually come into view, not merely have a transform that changes.
  const onScreen = (selector: string) => page.locator(selector).evaluate((el) => {
    const { left, right, top, bottom } = el.getBoundingClientRect();
    const x = (left + right) / 2;
    const y = (top + bottom) / 2;
    return Number(getComputedStyle(el).opacity) > 0.9 && x > 0 && x < innerWidth && y > 0 && y < innerHeight && right - left > 40;
  });
  await expect(page.locator('.intro-flying .lite-saturn')).toBeAttached();
  await expect.poll(() => onScreen('.lite-saturn'), { timeout: 5000, intervals: [100] }).toBe(true);
  await expect.poll(() => onScreen('.lite-earth'), { timeout: 5000, intervals: [100] }).toBe(true);
  await expect(page.locator('.intro')).toHaveCount(0, { timeout: 20_000 });
});

test('a refresh stays dark from the first painted frame', async ({ page }) => {
  await onboard(page);
  const cdp = await page.context().newCDPSession(page);
  // A slow processor widens the gap between the first paint and the app starting.
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const frames: Buffer[] = [];
  cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
    frames.push(Buffer.from(data, 'base64'));
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'png' });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Namaste, Asha' })).toBeVisible();
  await cdp.send('Page.stopScreencast');
  const brightness = await Promise.all(frames.map(async (frame) => {
    const { channels } = await sharp(frame).removeAlpha().stats();
    return (channels[0].mean + channels[1].mean + channels[2].mean) / 3;
  }));
  expect(brightness.length).toBeGreaterThan(0);
  expect(Math.max(...brightness)).toBeLessThan(90);
});

test('public pages show live results and lead straight to the birth form', async ({ page }) => {
  await page.goto('/panchang-today/');
  await expect(page.getByRole('cell', { name: 'Rahu Kaal' })).toBeVisible();
  await page.goto('/hi/rashifal-today/');
  await expect(page.locator('[data-widget] article')).toHaveCount(12);
  await expect(page.getByRole('link', { name: 'इसे Google Play पर पाएं' })).toHaveCount(2);
  await page.goto('/nakshatra-baby-names/');
  await page.getByLabel('Date of birth').fill('2026-12-01');
  await page.getByLabel('Time of birth').fill('09:30');
  await page.getByRole('button', { name: 'Find the name letter' }).click();
  await expect(page.getByText(/^Name letter: \w+$/)).toBeVisible();
  await page.goto('/kundli-matching/');
  await page.getByRole('link', { name: /Match two kundlis/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Your birth details' })).toBeVisible();
  await fillBirthForm(page, 'Asha', '1996-04-09', '14:20');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Kundli matching' })).toBeVisible();
});

test('a partner opening an invite link sees the match after adding their details', async ({ page, browser, contextOptions }) => {
  await onboard(page);
  await go(page, 'Match');
  await page.evaluate(() => Object.defineProperty(navigator, 'share', {
    value: async (data: ShareData) => { document.body.dataset.shared = data.text; },
  }));
  await page.getByRole('button', { name: 'Invite your partner' }).click();
  await page.getByRole('button', { name: 'Share the link' }).click();
  const link = (await page.locator('body').getAttribute('data-shared'))!.split('\n')[1];
  expect(link).toContain('/?start#/match?invite=');

  const partner = await (await browser.newContext(contextOptions)).newPage();
  const errors: string[] = [];
  partner.on('pageerror', (e) => errors.push(e.message));
  await partner.goto(link);
  await expect(partner.getByText('Asha wants to check your kundli match')).toBeVisible();
  await fillBirthForm(partner, 'Rahul', '1993-11-23', '06:10', 'Delhi');
  await partner.getByRole('button', { name: 'Continue' }).click();
  await expect(partner.getByRole('img', { name: /Guna score: \d+(\.\d)? \/ 36/ })).toBeVisible();
  await expect(partner.getByRole('combobox', { name: /Partner 1/ })).toHaveValue('invite');
  expect(errors).toEqual([]);
  await partner.context().close();
});

test.describe('living abroad', () => {
  test.use({ timezoneId: 'America/Los_Angeles' });

  test('uses the phone’s city for today, not the birth city', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-23T12:00:00-08:00'));
    await onboard(page);
    await expect(page.getByText('Wednesday, 23 December 2026')).toBeVisible();
    await go(page, 'Settings');
    await expect(page.getByRole('combobox', { name: 'Current city' })).toHaveValue(/Los Angeles/);
  });
});

test('works offline after the first visit', async ({ page, context }) => {
  await onboard(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
    }
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Namaste, Asha' })).toBeVisible();
  await go(page, 'Profiles');
  await page.getByRole('button', { name: 'Add profile' }).click();
  await fillBirthForm(page, 'Ravi', '1988-08-08', '08:08', 'Lucknow');
  await context.setOffline(false);
});
