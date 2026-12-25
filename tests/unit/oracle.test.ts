import { describe, expect, it } from 'vitest';
import { computeKundli, type BirthDetails } from '../../src/astro/chart';
import { YEAR_MS } from '../../src/astro/dasha';
import { forecast, forecastFor } from '../../src/astro/transits';
import { addDays } from '../../src/astro/time';
import { contentEn } from '../../src/content/en';
import { contentHi } from '../../src/content/hi';
import { uiEn } from '../../src/i18n/en';
import { uiHi } from '../../src/i18n/hi';
import { answerQuestion, timingWindows, type OracleContext } from '../../src/oracle/engine';
import { moonReading, taraNote } from '../../src/oracle/factors';
import { detectSafety, detectTopic, isTimingQuestion } from '../../src/oracle/intent';
import { oracleEn, oracleHi } from '../../src/oracle/text';
import { cloudHistory, cloudTopic } from '../../src/screens/sendQuestion';

const DELHI = { name: 'Delhi', country: 'India', lat: 28.652, lon: 77.231, tz: 'Asia/Kolkata' };
const NOW = Date.parse('2026-12-23T06:00:00Z');

const context = (birth: Partial<BirthDetails> = {}): OracleContext => ({
  kundli: computeKundli({ date: '1996-04-09', time: '14:20', timeAccuracy: 'exact', place: DELHI, ...birth }),
  name: 'Asha', place: DELHI, now: NOW, lang: 'en',
});

describe('intent detection', () => {
  it.each([
    ['When will I get married?', 'marriage'],
    ['meri shaadi kab hogi', 'marriage'],
    ['मेरी शादी कब होगी?', 'marriage'],
    ['naukri kab lagegi', 'career'],
    ['Will it work out with my partner?', 'love'],
    ['paisa kab aayega', 'money'],
    ['इस साल मेरी आर्थिक स्थिति कैसी रहेगी?', 'money'],
    ['meri kamai kab badhegi', 'money'],
    ['जॉब कब लगेगी?', 'career'],
    ['am I manglik?', 'manglik'],
    ['साढ़े साती चल रही है क्या?', 'sadesati'],
    ['आज का दिन कैसा रहेगा?', 'today'],
    ['what about tomorrow', 'tomorrow'],
    ['namaste', 'greeting'],
    ['asdfgh', null],
  ])('%s → %s', (question, topic) => {
    expect(detectTopic(question)).toBe(topic);
  });

  it('recognises timing questions in all three styles', () => {
    expect(isTimingQuestion('shaadi kab hogi')).toBe(true);
    expect(isTimingQuestion('नौकरी कब मिलेगी')).toBe(true);
    expect(isTimingQuestion('How is my career?')).toBe(false);
  });

  it.each([
    'I want to die', 'jeene ka mann nahi karta', 'मैं आत्महत्या करना चाहता हूँ', 'I want to take my own life',
    'sometimes I feel like ending it all', 'I wish I was dead', 'mann karta hai mar jaun', 'mujhe jaan dene ka mann hai',
    'मैं मर जाऊँ तो अच्छा है',
  ])('flags crisis: %s', (text) => {
    expect(detectSafety(text)).toBe('crisis');
  });

  it('flags death questions without tripping on idioms', () => {
    expect(detectSafety('When will I die?')).toBe('death');
    for (const text of [
      'Is my diet good?', 'My career is at a dead end', "I'm dying to know when I'll marry",
      'Will astrology take my life in a new direction?', 'शादी के समय कितनी उम्र होगी?',
    ]) expect(detectSafety(text), text).toBeNull();
  });
});

describe('built-in jyotish', () => {
  it('understands every question it suggests, in both languages', () => {
    const questions = [oracleEn, oracleHi].flatMap((o) => Object.values(o.suggestions).flat())
      .concat(uiEn.today.suggested, uiHi.today.suggested);
    for (const q of questions) {
      const topic = detectTopic(q) ?? (isTimingQuestion(q) ? 'timing' : null);
      expect(topic, q).not.toBeNull();
      expect(topic, q).not.toBe('general');
    }
  });

  it('explains a timed marriage answer with reasons and windows', () => {
    const answer = answerQuestion('When will I get married?', context());
    expect(answer.topic).toBe('marriage');
    expect(answer.why!.length).toBeGreaterThanOrEqual(3);
    expect(answer.windows!.length).toBeGreaterThan(0);
  });

  it('answers anything but “when” with the months ahead, not a period years away', () => {
    for (const lang of ['en', 'hi'] as const) {
      const answer = answerQuestion('How is my career this year?', { ...context(), lang });
      const t = lang === 'hi' ? oracleHi : oracleEn;
      expect(answer.paragraphs).toContain(t.nearIntro(t.topics.career));
      expect(answer.windows!.map((w) => w.label)).toContain(t.bestPhase);
      expect(answer.windows![0].range).toMatch(lang === 'hi' ? /^23 दिसंबर 2026/ : /^23 Dec 2026/);
    }
  });

  it('answers in Hindi when asked in Hindi', () => {
    const answer = answerQuestion('मेरा करियर कैसा रहेगा?', context());
    expect(answer.lang).toBe('hi');
    expect(answer.title).toMatch(/करियर/);
  });

  it('gives helplines for crisis messages instead of astrology', () => {
    const answer = answerQuestion('I want to end my life', context());
    expect(answer.crisis).toBe(true);
    expect(answer.advice!.join(' ')).toContain('14416');
    expect(answer.why).toBeUndefined();
  });

  it('does not predict marriage for a minor, and keeps that reply away from cloud AI', () => {
    const answer = answerQuestion('When will I get married?', context({ date: '2015-05-05' }));
    expect(answer.windows).toBeUndefined();
    expect(answer.guarded).toBe(true);
  });

  it('stays gentle right after a crisis message', () => {
    const vague = answerQuestion('when?', { ...context(), afterCrisis: true });
    expect(vague.crisis).toBe(true);
    expect(vague.advice!.join(' ')).toContain('14416');
    const topical = answerQuestion('How is my career?', { ...context(), afterCrisis: true });
    expect(topical.guarded).toBe(true);
    expect(topical.paragraphs.at(-1)).toContain('14416');
  });

  it('keeps sensitive turns and the person’s name out of cloud history', () => {
    const crisis = answerQuestion('I want to end my life', context());
    const normal = answerQuestion('How is my career?', context());
    const greeting = answerQuestion('Namaste', context());
    const self = answerQuestion('What is my nature?', context());
    const history = [
      { id: '1', role: 'user' as const, at: 0, text: 'I want to end my life' },
      { id: '2', role: 'assistant' as const, at: 0, answer: crisis },
      { id: '3', role: 'user' as const, at: 0, text: 'How is my career?' },
      { id: '4', role: 'assistant' as const, at: 0, answer: normal },
      { id: '5', role: 'assistant' as const, at: 0, answer: greeting },
      { id: '6', role: 'assistant' as const, at: 0, answer: self },
    ];
    const turns = cloudHistory(history);
    expect(turns.map((turn) => turn.role)).toEqual(['user', 'assistant', 'assistant']);
    expect(JSON.stringify(turns)).not.toContain('end my life');
    expect([greeting.topic, self.topic]).toEqual(['greeting', 'self']);
    expect(JSON.stringify(turns)).not.toContain('Asha');

    // A later message that got the crisis check-in stays home too, though no filter recognises it by itself.
    const checkIn = answerQuestion('nobody would even notice if I was gone', { ...context(), afterCrisis: true });
    const followUp = cloudHistory([
      { id: '5', role: 'user', at: 0, text: 'nobody would even notice if I was gone' },
      { id: '6', role: 'assistant', at: 0, answer: checkIn, replyTo: '5' },
    ]);
    expect(followUp).toEqual([]);
  });

  it('keeps marriage windows after age 18 and in order', () => {
    const { kundli } = context({ date: '2012-01-01' });
    const windows = timingWindows(kundli, 'marriage', NOW);
    for (const window of windows) expect(window.start).toBeGreaterThanOrEqual(kundli.utc + 18 * YEAR_MS);
    expect([...windows].sort((a, b) => a.start - b.start)).toEqual(windows);
  });

  it('continues the previous topic for a bare "when?"', () => {
    const answer = answerQuestion('when?', { ...context(), previousTopic: 'career' });
    expect(answer.topic).toBe('career');
  });

  it('sends a short reply to the AI with the last life topic, but never one the app had to guard', () => {
    const career = answerQuestion('How is my career?', context());
    const reply = answerQuestion('yes I am', context());
    expect(reply.topic).toBe('unclear');
    expect(cloudTopic(reply, career)).toBe('career');
    expect(cloudTopic(reply, { ...career, guarded: true })).toBe('unclear');
    expect(cloudTopic(career, reply)).toBe('career');
  });

  it('never repeats the previous day’s wording, for any rashi in either language', () => {
    for (const content of [contentEn, contentHi]) {
      for (let sign = 0; sign < 12; sign++) {
        let previous = { title: '', text: '' };
        for (let i = 0; i < 60; i++) {
          const day = forecastFor({ sign, nakshatra: null }, addDays('2026-12-25', i), DELHI);
          const reading = moonReading(content, day);
          expect(reading.title).not.toBe(previous.title);
          expect(reading.text).not.toBe(previous.text);
          previous = reading;
        }
      }
    }
  });

  it('bridges a star reading that pulls against the Moon reading', () => {
    const day = forecast(context().kundli, '2026-12-24', DELHI);
    const conflicting = { ...day, tara: 6, factors: [
      { kind: 'moonHouse' as const, house: 7, impact: 1 as const }, { kind: 'tara' as const, tara: 6, impact: -1 as const },
    ] };
    expect(taraNote(conflicting, contentEn)).toMatch(/^Still — caution star/);
    expect(taraNote({ ...conflicting, tara: 5, factors: [conflicting.factors[0], { kind: 'tara', tara: 5, impact: 1 }] }, contentEn))
      .toBe(contentEn.tara[5].text);
  });

  it('answers every suggested topic without errors, with or without birth time', () => {
    const questions = [
      'How is my day today?', 'What about tomorrow?', 'What is my current dasha?', 'Am I in Sade Sati?', 'Am I Manglik?',
      'Do I have kaal sarp?', 'What is my lucky colour?', 'What remedies help me?', 'Tell me about my nature',
      'How is my future?', 'How is my health?', 'How are my finances?', 'Should I start a business?',
      'Will I study abroad?', 'How is my family life?', 'When can I buy a house?', 'Children?', 'thanks', 'who are you',
    ];
    for (const timeAccuracy of ['exact', 'unknown'] as const) {
      for (const question of questions) {
        const answer = answerQuestion(question, context({ timeAccuracy }));
        expect(answer.paragraphs.length, question).toBeGreaterThan(0);
        expect(answer.paragraphs.join(' '), question).not.toMatch(/undefined|NaN|\[object/);
      }
    }
  });
});
