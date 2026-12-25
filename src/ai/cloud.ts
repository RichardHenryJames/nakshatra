import { useEffect, useState } from 'react';
import type { Lang } from '../oracle/engine';
import type { ChartContext } from './context';

export const cloudEndpoint: string = (import.meta.env.VITE_AI_ENDPOINT ?? '').replace(/\/+$/, '');
export const cloudAvailable = cloudEndpoint !== '';

let readiness: Promise<boolean> | null = null;

/** Whether the server has an AI key to answer with, asked once per session. */
export function cloudReady(): Promise<boolean> {
  if (!cloudAvailable) return Promise.resolve(false);
  readiness ??= fetch(`${cloudEndpoint}/ask`, { signal: AbortSignal.timeout(8_000) })
    .then(async (response) => response.ok && ((await response.json()) as { ready?: boolean }).ready === true)
    .catch(() => {
      // Offline or unreachable: ask again next time.
      readiness = null;
      return false;
    });
  return readiness;
}

export function useCloudReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void cloudReady().then((value) => !cancelled && setReady(value));
    return () => {
      cancelled = true;
    };
  }, []);
  return ready;
}

const INSTALL_KEY = 'nakshatra.install';

/** A random id for this install, only used to share the free AI quota fairly. */
function installId(): string {
  try {
    const saved = localStorage.getItem(INSTALL_KEY);
    if (saved) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(INSTALL_KEY, id);
    return id;
  } catch {
    return 'private-browsing';
  }
}

export function forgetInstallId(): void {
  try {
    localStorage.removeItem(INSTALL_KEY);
  } catch { /* storage blocked: nothing was saved */ }
}

export interface CloudTurn {
  role: 'user' | 'assistant';
  content: string;
}

/** The day's free AI answers are used up. */
export class CloudLimitError extends Error {}

export type CloudReply = { answer: string; followups?: string[] } | { offTopic: true } | { safety: 'crisis' | 'death' };

async function post<T>(path: string, body: unknown, timeoutMs: number): Promise<T> {
  const response = await fetch(`${cloudEndpoint}${path}`, {
    method: 'POST',
    // Not application/json: that needs a preflight, which the server's host refuses to the apps.
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (response.status === 429) {
    const { error } = (await response.json().catch(() => ({}))) as { error?: string };
    if (error === 'Daily limit reached') throw new CloudLimitError(error);
  }
  if (!response.ok) throw new Error(`AI service returned ${response.status}`);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export async function askCloud(question: string, lang: Lang, history: CloudTurn[], context: ChartContext): Promise<CloudReply> {
  const reply = await post<CloudReply>('/ask', {
    question: question.slice(0, 500),
    lang,
    device: installId(),
    history: history.slice(-6).map((h) => ({ ...h, content: h.content.slice(0, 1500) })),
    context,
    // This version shows headings and bold dates; older ones get plain text.
    rich: true,
  }, 30_000);
  if ('answer' in reply && !reply.answer?.trim()) throw new Error('Empty AI answer');
  return reply;
}

export async function reportAnswer(question: string, answer: string): Promise<void> {
  await post('/report', { question: question.slice(0, 500), answer: answer.slice(0, 4000) }, 10_000);
}
