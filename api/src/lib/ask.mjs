// The Ask endpoint: safety, topic and rate checks, then the free model chain. Questions are never stored.
import { randomUUID } from 'node:crypto';
import { misnamesLord } from './facts.mjs';
import { detectSafety, isOffTopic, looksLikeCode } from './guard.mjs';
import { createModelChain, providerSteps } from './models.mjs';
import { HEADINGS, buildMessages, replyIn, validContext } from './prompt.mjs';

// Room for six turns of long Hindi answers, which take three bytes a letter.
export const MAX_ASK_BODY = 40 * 1024;

const reply = (status, body) => ({ status, body });

function parse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const validAsk = (input) => typeof input?.question === 'string' && !!input.question.trim() && input.question.length <= 500
  && ['en', 'hi'].includes(input.lang) && /^[\w-]{8,64}$/.test(input.device ?? '')
  && Array.isArray(input.history) && input.history.length <= 6
  && input.history.every((h) => ['user', 'assistant'].includes(h?.role) && typeof h.content === 'string' && h.content.length <= 1500)
  && validContext(input.context);

// The layout's section titles, which a model sometimes leaves unbolded.
const HEADING_LINE = new RegExp(`^[ \\t*]*(${Object.values(HEADINGS).flatMap(Object.values).join('|')})[ \\t*:]*$`, 'gim');

const tidy = (text) => text.replace(/^#+\s*/gm, '').replace(/^[ \t]*[-*•][ \t]+/gm, '• ').replace(/\*{3,}/g, '**')
  .replace(HEADING_LINE, '**$1**')
  // A label copied from the facts.
  .replace(/^(• )?\**REMEDY\**[ \t]*:\**[ \t]*/gim, '$1')
  // Single-star italics would show as stray stars.
  .replace(/(?<!\*)\*(?![*\s])([^*\n]+?)(?<![*\s])\*(?!\*)/g, '$1')
  // Models favour non-breaking hyphens and narrow spaces, which some phone fonts lack.
  .replace(/\u2011/g, '-').replace(/[\u00a0\u202f]/g, ' ').replace(/\b(aspect)-ed\b/gi, '$1ed')
  // Their most common Hindi slip: कुंडली is feminine (but कुंडली मिलान is not).
  .replace(/आप(?:के|का)(?=\s+(?:जन्म\s+)?कुंडली(?!\s+मिलान))/g, 'आपकी').trim();

// For app versions that cannot show bold.
const plain = (text) => text.replace(/\*\*(.*?)\*\*/g, '$1');

/** Splits off the model's closing "NEXT: a | b | c" line, which becomes follow-up buttons. */
function followUps(text) {
  const match = /(^|\n)[ \t*]*NEXT[ \t*]*:[ \t*]*([^\n]*)\s*$/i.exec(text);
  if (!match) return { answer: text, followups: [] };
  const followups = match[2].split('|').map((q) => plain(q).replace(/^\s*(\d+[.)]|•)\s*/, '').trim())
    .filter((q) => q && q.length <= 90).slice(0, 3);
  return { answer: text.slice(0, match.index).trim(), followups };
}

/** @param reports where reported answers are kept (blobStore-like), if configured. */
export function createAskService({ env, fetchImpl, now = Date.now, log = console, reports }) {
  const steps = providerSteps(env);
  const complete = createModelChain(steps, { fetchImpl, now, log });
  // Best effort per instance. Free provider quotas are the hard ceiling; no paid key means no bill.
  const limits = {
    minute: Number(env.AI_PER_MINUTE ?? 10), device: Number(env.AI_DEVICE_DAILY ?? 25),
    client: Number(env.AI_IP_DAILY ?? 200), all: Number(env.AI_DAILY_CAP ?? 1000), report: 10,
  };
  const recent = new Map();
  const daily = { day: '', counts: new Map() };

  const tooFast = (client) => {
    const time = now();
    const hits = (recent.get(client) ?? []).filter((t) => time - t < 60_000);
    const over = hits.length >= limits.minute;
    if (!over) hits.push(time);
    recent.set(client, hits);
    if (recent.size > 10_000) recent.clear();
    return over;
  };

  /** Counts a use against every [key, maximum] pair unless one is already full. */
  const use = (...pairs) => {
    const day = new Date(now()).toISOString().slice(0, 10);
    if (daily.day !== day) Object.assign(daily, { day, counts: new Map() });
    if (pairs.some(([key, max]) => (daily.counts.get(key) ?? 0) >= max)) return false;
    for (const [key] of pairs) daily.counts.set(key, (daily.counts.get(key) ?? 0) + 1);
    return true;
  };

  return {
    ready: () => steps.length > 0,

    async ask({ text, client = 'unknown' }) {
      if (text === null) return reply(413, { error: 'Too large' });
      if (tooFast(client)) return reply(429, { error: 'Too many requests' });
      const input = parse(text);
      if (!validAsk(input)) return reply(400, { error: 'Invalid request' });
      const safety = detectSafety(input.question);
      if (safety) return reply(200, { safety });
      if (isOffTopic(input.question)) return reply(200, { offTopic: true });
      if (!steps.length) return reply(503, { error: 'AI is not configured' });
      // Only questions that reach a model count.
      if (!use(['all', limits.all], [`ip ${client}`, limits.client], [`device ${input.device}`, limits.device])) {
        return reply(429, { error: 'Daily limit reached' });
      }
      // Gemma, then Qwen, write much better Hindi and Hinglish; gpt-oss is fastest and best in English.
      const prefer = replyIn(input.lang, input.question) === 'en' ? [] : ['cloudflare/@cf/google/gemma', 'groq/qwen'];
      const answer = await complete(buildMessages(input), prefer, (text) => !misnamesLord(text, input.context));
      if (!answer) return reply(502, { error: 'AI is busy' });
      if (/^\W*OFF_TOPIC\b/.test(answer.text) || looksLikeCode(answer.text)) return reply(200, { offTopic: true });
      const { answer: said, followups } = followUps(tidy(answer.text));
      return reply(200, { answer: input.rich === true ? said : plain(said), model: answer.model, ...(followups.length && { followups }) });
    },

    async report({ text, client = 'unknown' }) {
      const input = parse(text ?? '');
      if (typeof input?.question !== 'string' || typeof input.answer !== 'string') return reply(400, { error: 'Invalid request' });
      if (!use([`report ${client}`, limits.report])) return reply(429, { error: 'Too many reports' });
      const updatedAt = new Date(now()).toISOString();
      const record = { version: 1, updatedAt, question: input.question.slice(0, 500), answer: input.answer.slice(0, 4000) };
      if (reports) await reports.write(`${updatedAt.slice(0, 10)}-${randomUUID()}`, record, null);
      else log.warn('AI report dropped: no storage is configured');
      return reply(204);
    },
  };
}
