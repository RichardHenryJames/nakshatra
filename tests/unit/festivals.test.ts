import { describe, expect, it } from 'vitest';
import { hinduCalendar, type CalendarEvent } from '../../src/astro/festivals';

const DELHI = { name: 'New Delhi', country: 'India', lat: 28.6356, lon: 77.2245, tz: 'Asia/Kolkata' };
const year = hinduCalendar('2027-01-01', '2027-12-31', DELHI);
const dates = (id: CalendarEvent['id']) => year.filter((e) => e.id === id).map((e) => e.date.slice(5));

// Drik Panchang, New Delhi, 2027.
describe('monthly fasts', () => {
  it('keeps every smarta Ekadashi, including the lost and doubled tithis', () => {
    expect(dates('ekadashi')).toEqual([
      '01-03', '01-18', '02-02', '02-17', '03-04', '03-18', '04-02', '04-17', '05-02', '05-16', '06-01', '06-14',
      '06-30', '07-14', '07-29', '08-12', '08-28', '09-11', '09-26', '10-11', '10-25', '11-10', '11-24', '12-09', '12-23',
    ]);
  });

  it('keeps Pradosh on the evening with the most Trayodashi', () => {
    expect(dates('pradosh')).toEqual([
      '01-05', '01-20', '02-03', '02-18', '03-05', '03-20', '04-04', '04-18', '05-03', '05-17', '06-02', '06-16',
      '07-01', '07-15', '07-31', '08-14', '08-29', '09-13', '09-27', '10-12', '10-27', '11-11', '11-25', '12-11', '12-25',
    ]);
  });

  it('keeps Sankashti by moonrise', () => {
    expect(dates('sankashti')).toEqual([
      '01-25', '02-24', '03-25', '04-24', '05-23', '06-22', '07-22', '08-20', '09-19', '10-18', '11-17', '12-16',
    ]);
  });

  it('keeps the Purnima fast and the Amavasya day', () => {
    expect(dates('purnima')).toEqual([
      '01-22', '02-20', '03-22', '04-20', '05-20', '06-18', '07-18', '08-16', '09-15', '10-15', '11-13', '12-13',
    ]);
    expect(dates('amavasya')).toEqual([
      '01-07', '02-06', '03-08', '04-06', '05-06', '06-04', '07-04', '08-02', '08-31', '09-30', '10-29', '11-28', '12-27',
    ]);
  });
});

describe('festivals', () => {
  it.each([
    ['lohri', '01-14'], ['sankranti', '01-15'], ['vasantPanchami', '02-11'], ['shivaratri', '03-06'],
    ['holika', '03-21'], ['holi', '03-22'], ['navratri', '04-07'], ['baisakhi', '04-14'], ['ramNavami', '04-15'],
    ['hanumanJayanti', '04-20'], ['akshayaTritiya', '05-09'], ['buddhaPurnima', '05-20'], ['vatSavitri', '06-04'],
    ['gangaDussehra', '06-13'], ['rathYatra', '07-05'], ['guruPurnima', '07-18'], ['hariyaliTeej', '08-04'],
    ['nagPanchami', '08-06'], ['rakshaBandhan', '08-17'], ['janmashtami', '08-25'], ['hartalikaTeej', '09-03'],
    ['ganeshChaturthi', '09-04'], ['anantChaturdashi', '09-14'], ['sharadNavratri', '09-30'], ['durgaAshtami', '10-07'],
    ['mahaNavami', '10-08'], ['dussehra', '10-09'], ['sharadPurnima', '10-14'], ['karwaChauth', '10-18'],
    ['dhanteras', '10-27'], ['diwali', '10-29'], ['govardhanPuja', '10-30'], ['bhaiDooj', '10-31'],
    ['chhathPuja', '11-04'], ['gurunanakJayanti', '11-14'],
  ] as const)('%s falls on 2027-%s', (id, date) => {
    expect(dates(id)).toEqual([date]);
  });

  it('matches published Janmashtami dates in other years', () => {
    const on = (y: number) => hinduCalendar(`${y}-07-15`, `${y}-09-15`, DELHI).find((e) => e.id === 'janmashtami')?.date;
    expect([2025, 2026, 2028, 2029].map(on)).toEqual(['2025-08-15', '2026-09-04', '2028-08-13', '2029-09-01']);
  });

  it('keeps the 2026 dates that need Bhadra, muhurta and leap-month rules', () => {
    const by2026 = hinduCalendar('2026-01-01', '2026-12-31', DELHI);
    const on = (id: CalendarEvent['id']) => by2026.filter((e) => e.id === id).map((e) => e.date.slice(5));
    expect([on('holika'), on('holi'), on('akshayaTritiya'), on('gangaDussehra'), on('dussehra'), on('diwali')])
      .toEqual([['03-03'], ['03-04'], ['04-19'], ['05-25'], ['10-20'], ['11-08']]);
  });

  it('skips the leap month of 2026 and times fasts broken at moonrise', () => {
    const spring = hinduCalendar('2026-05-01', '2026-07-31', DELHI);
    expect(spring.filter((e) => e.id === 'ekadashi' && e.adhik).map((e) => e.date)).toEqual(['2026-05-27', '2026-06-11']);
    expect(spring.find((e) => e.id === 'guruPurnima')?.date).toBe('2026-07-29');
    const karwa = year.find((e) => e.id === 'karwaChauth')!;
    // Moonrise in Delhi on 18 October 2027 is about 7:35 pm.
    expect(Math.abs(karwa.moonrise! - Date.parse('2027-10-18T19:35:00+05:30'))).toBeLessThan(10 * 60_000);
  });
});
