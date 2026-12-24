import type { Kundli } from '../astro/chart';
import { PLANETS } from '../astro/constants';
import { YEAR_MS, currentDasha, vimshottari } from '../astro/dasha';
import { formatDate } from '../i18n/format';
import { namesEn } from '../content/names';
import type { Lang } from '../oracle/engine';

export const cloudEndpoint: string = (import.meta.env.VITE_AI_ENDPOINT ?? '').replace(/\/+$/, '');
export const cloudAvailable = cloudEndpoint !== '';

/** Only computed chart facts are sent: no name, birth date, time or place. */
export function chartFacts(kundli: Kundli, now: number) {
  const current = currentDasha(vimshottari(kundli.planets.moon.longitude, kundli.utc), now);
  return {
    birthTime: kundli.timeAccuracy,
    adult: now - kundli.utc >= 18 * YEAR_MS,
    ascendant: kundli.useMoonChart ? null : namesEn.signs[kundli.ascendant.sign],
    moonNakshatra: namesEn.nakshatras[kundli.planets.moon.nakshatra],
    housesFrom: kundli.useMoonChart ? 'moon' : 'ascendant',
    planets: PLANETS.map((p) => {
      const info = kundli.planets[p];
      return {
        planet: namesEn.planets[p], sign: namesEn.signs[info.sign], house: info.house, dignity: info.dignity,
        retrograde: info.retrograde, combust: info.combust,
      };
    }),
    dasha: current && {
      maha: namesEn.planets[current.maha.lord],
      antar: namesEn.planets[current.antar.lord],
      antarEnds: formatDate(current.antar.end, 'en', 'UTC'),
    },
    today: new Date(now).toISOString().slice(0, 10),
  };
}

export interface CloudTurn {
  role: 'user' | 'assistant';
  content: string;
}

async function post<T>(path: string, body: unknown, timeoutMs: number): Promise<T> {
  const response = await fetch(`${cloudEndpoint}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`AI service returned ${response.status}`);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export async function askCloud(question: string, history: CloudTurn[], kundli: Kundli, language: Lang): Promise<string> {
  const { answer } = await post<{ answer: string }>('/v1/chat', {
    question: question.slice(0, 500),
    history: history.slice(-6).map((h) => ({ ...h, content: h.content.slice(0, 1500) })),
    chart: chartFacts(kundli, Date.now()),
    language,
  }, 30_000);
  if (!answer?.trim()) throw new Error('Empty AI answer');
  return answer.trim();
}

export async function reportAnswer(question: string, answer: string): Promise<void> {
  await post('/v1/report', { question: question.slice(0, 500), answer: answer.slice(0, 4000) }, 10_000);
}
