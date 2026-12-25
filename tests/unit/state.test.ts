import { describe, expect, it } from 'vitest';
import { hindiClock } from '../../src/i18n/format';
import { REMINDER_DAYS, buildReminders } from '../../src/platform/reminders';
import { defaultData, losesData, parseData, type Profile } from '../../src/state/model';
import { reducer } from '../../src/state/store';

const place = { name: 'Patna', country: 'India', lat: 25.594, lon: 85.136, tz: 'Asia/Kolkata' };
const profile: Profile = { id: 'a', name: 'Asha', relation: 'self', date: '1996-04-09', time: '14:20', timeAccuracy: 'exact', place };

describe('chat replies', () => {
  const withProfile = reducer(defaultData('en'), { type: 'addProfile', profile });
  const asked = reducer(withProfile, { type: 'addMessage', profileId: 'a', message: { id: 'q', role: 'user', at: 0, text: 'hi' } });
  const reply = { id: 'r', role: 'assistant' as const, at: 0, replyTo: 'q' };

  it('are dropped when the question or profile was deleted meanwhile', () => {
    expect(reducer(asked, { type: 'addMessage', profileId: 'a', message: reply }).chats.a).toHaveLength(2);
    const cleared = reducer(asked, { type: 'clearChat', profileId: 'a' });
    expect(reducer(cleared, { type: 'addMessage', profileId: 'a', message: reply }).chats.a).toBeUndefined();
    const deleted = reducer(asked, { type: 'deleteProfile', id: 'a' });
    expect(reducer(deleted, { type: 'addMessage', profileId: 'a', message: reply }).chats.a).toBeUndefined();
  });
});

describe('AI answers', () => {
  it('are on unless the person turned them off themselves', () => {
    const stored = (settings: object) => parseData(JSON.stringify({ version: 1, settings }), 'en').settings.cloudAi;
    expect(stored({ cloudAi: false })).toBe(true);
    expect(stored({ cloudAi: false, aiChoice: true })).toBe(false);
  });
});

describe('unreadable data', () => {
  it('is detected so it can be backed up before saving', () => {
    for (const raw of ['{broken', JSON.stringify({ version: 2 }), JSON.stringify({ version: 1, profiles: [{ id: 'x' }] })]) {
      expect(losesData(raw, parseData(raw, 'en')), raw).toBe(true);
    }
    const good = JSON.stringify({ version: 1, profiles: [profile] });
    expect(losesData(good, parseData(good, 'en'))).toBe(false);
    expect(losesData(null, parseData(null, 'en'))).toBe(false);
  });
});

describe('daily reminders', () => {
  it('cover two months and end with an invitation to reopen', async () => {
    const now = Date.parse('2026-12-23T12:00:00Z');
    const reminders = await buildReminders(profile, { lang: 'en', reminder: { enabled: true, time: '07:30' } }, place, now);
    expect(reminders).toHaveLength(REMINDER_DAYS);
    expect(new Set(reminders.map((r) => r.id)).size).toBe(REMINDER_DAYS);
    expect(reminders.every((r) => r.at.getTime() > now)).toBe(true);
    expect(reminders.at(-1)!.body).toMatch(/Open Nakshatra/);
    expect(reminders.at(-1)!.details).toBeUndefined();
    expect(reminders[0].body).toMatch(/· Rahu Kaal: .+–.+/);
    expect(reminders[0].details).toContain('Rahu Kaal');
    // 27 December 2026 is Sankashti Chaturthi, so that morning's note leads with it.
    const sankashti = reminders.find((r) => r.at.getDate() === 27)!;
    expect(sankashti.body).toMatch(/^Sankashti Chaturthi · /);
    expect(sankashti.details).toMatch(/^Sankashti Chaturthi\n/);
    expect(await buildReminders(profile, { lang: 'en', reminder: { enabled: false, time: '07:30' } }, place, now)).toEqual([]);
  });

  it('write Hindi times with the part of the day, not am/pm', async () => {
    const now = Date.parse('2026-12-23T12:00:00Z');
    const [first] = await buildReminders(profile, { lang: 'hi', reminder: { enabled: true, time: '07:30' } }, place, now);
    expect(first.body).toMatch(/राहुकाल: (सुबह|दोपहर|शाम)\s\d{1,2}:\d\d–(सुबह|दोपहर|शाम)\s\d{1,2}:\d\d/);
    expect([hindiClock(0, 5), hindiClock(4, 0), hindiClock(12, 0), hindiClock(20, 0)].map((s) => s.replace('\u00a0', ' ')))
      .toEqual(['रात 12:05', 'सुबह 4:00', 'दोपहर 12:00', 'रात 8:00']);
  });
});
