import { describe, expect, it } from 'vitest';
import { defaultData, parseData } from '../../src/state/model';

const place = { name: 'Patna', country: 'India', lat: 25.594, lon: 85.136, tz: 'Asia/Kolkata' };
const profile = { id: 'a', name: 'Asha', relation: 'self', date: '1996-04-09', time: '14:20', timeAccuracy: 'exact', place };

describe('stored data', () => {
  it('starts fresh when the value is missing or unreadable', () => {
    expect(parseData(null, 'hi')).toEqual(defaultData('hi'));
    expect(parseData('{not json', 'en')).toEqual(defaultData('en'));
  });

  it('drops broken profiles and chat entries instead of crashing', () => {
    const answer = { topic: 'self', lang: 'en', title: 't', paragraphs: ['p'], suggestions: [] };
    const data = parseData(JSON.stringify({
      version: 1,
      profiles: [profile, { ...profile, id: 'b', place: { ...place, tz: 'Mars/Olympus' } }],
      activeProfileId: 'b',
      chats: { a: [{ id: '1', role: 'user', text: 'hi' }, { id: '2', role: 'assistant' }, { id: '3', role: 'assistant', answer }], b: 'x' },
    }), 'en');
    expect(data.profiles.map((p) => p.id)).toEqual(['a']);
    expect(data.activeProfileId).toBe('a');
    expect(data.chats.a.map((m) => m.id)).toEqual(['1', '3']);
    expect(data.chats.b).toEqual([]);
  });
});
