// Free OpenAI-compatible models, tried in order. A model that just failed sits out for a while, so it
// does not cost every question its timeout; it is still tried when all the others fail too.

const STEP_MS = 15_000;
const TOTAL_MS = 25_000;
const MAX_REST_MS = 30 * 60_000;

const list = (value, fallback) => {
  const ids = (value ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return ids.length ? ids : fallback;
};

/** Every model the configured keys reach, best first. */
export function providerSteps(env) {
  const steps = [];
  if (env.GROQ_API_KEY) {
    for (const model of list(env.GROQ_MODELS, ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'])) {
      // Hidden reasoning counts against Groq's free 8K tokens a minute, so it is kept small.
      const effort = model.includes('gpt-oss') ? 'low' : model.startsWith('qwen/') ? 'none' : undefined;
      steps.push({
        id: `groq/${model}`, url: 'https://api.groq.com/openai/v1/chat/completions', key: env.GROQ_API_KEY,
        body: { model, max_completion_tokens: 1400, ...(effort && { reasoning_effort: effort }) },
      });
    }
  }
  if (env.CLOUDFLARE_ACCOUNT_ID && env.CLOUDFLARE_API_TOKEN) {
    const url = `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/ai/v1/chat/completions`;
    // Gemma writes the best Hindi and costs a third of the free allowance per answer that gpt-oss does.
    for (const model of list(env.CLOUDFLARE_MODELS, ['@cf/google/gemma-4-26b-a4b-it', '@cf/openai/gpt-oss-120b', '@cf/qwen/qwen3.8-27b'])) {
      // Hidden reasoning is turned off where it can be: it costs free quota and time.
      const thinking = /qwen|gemma/.test(model) && { chat_template_kwargs: { enable_thinking: false } };
      steps.push({ id: `cloudflare/${model}`, url, key: env.CLOUDFLARE_API_TOKEN, body: { model, max_tokens: 1600, ...thinking } });
    }
  }
  // Any other OpenAI-compatible service, such as a paid key.
  if (env.AI_BASE_URL && env.AI_API_KEY && env.AI_MODEL) {
    steps.push({
      id: `custom/${env.AI_MODEL}`, url: `${env.AI_BASE_URL.replace(/\/+$/, '')}/chat/completions`, key: env.AI_API_KEY,
      body: { model: env.AI_MODEL, max_tokens: 1600 },
    });
  }
  return steps;
}

/** A cut-off answer keeps its complete sentences. */
function wholeSentences(text) {
  const end = Math.max(...['.', '।', '!', '?'].map((mark) => text.lastIndexOf(mark)));
  return end > 0 ? text.slice(0, end + 1) : text;
}

async function call(step, messages, timeoutMs, fetchImpl) {
  const response = await fetchImpl(step.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${step.key}` },
    body: JSON.stringify({ ...step.body, messages, temperature: 0.4 }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw Object.assign(new Error('Refused'), { status: response.status, retryAfter: Number(response.headers.get('retry-after')) || 0 });
  }
  const choice = (await response.json()).choices?.[0];
  // Some models put their reasoning in the answer; it is never part of it.
  const text = String(choice?.message?.content ?? '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim();
  if (!text) throw new Error('Empty');
  return choice.finish_reason === 'length' ? wholeSentences(text) : text;
}

function restFor(error) {
  if (error.status === 429) return Math.min(MAX_REST_MS, Math.max(5_000, error.retryAfter * 1000 || 60_000));
  if (error.status === 404) return MAX_REST_MS;
  return !error.status || error.status >= 500 ? 60_000 : 0;
}

export function createModelChain(steps, { fetchImpl = fetch, now = Date.now, log = console } = {}) {
  const restingUntil = new Map();

  /**
   * The first model's answer, or null when none could give one. Ids starting with a `prefer` entry are tried first, in
   * that order. An answer `accept` rejects gets one more model; if that is no better, the first answer stands.
   */
  return async function complete(messages, prefer = [], accept = () => true) {
    const deadline = now() + TOTAL_MS;
    const rank = (step) => {
      const at = prefer.findIndex((prefix) => step.id.startsWith(prefix));
      return at < 0 ? prefer.length : at;
    };
    const order = [...steps].sort((a, b) => rank(a) - rank(b));
    const ready = order.filter((step) => (restingUntil.get(step.id) ?? 0) <= now());
    let doubtful = null;
    for (const step of [...ready, ...order.filter((s) => !ready.includes(s))]) {
      const left = deadline - now();
      if (left < 2_000) break;
      try {
        const text = await call(step, messages, Math.min(STEP_MS, left), fetchImpl);
        restingUntil.delete(step.id);
        if (accept(text)) return { text, model: step.id };
        log.warn(`AI model ${step.id} misread the chart`);
        if (doubtful) break;
        doubtful = { text, model: step.id };
      } catch (error) {
        const rest = restFor(error);
        if (rest) restingUntil.set(step.id, now() + rest);
        // Never the body: providers may echo the question back.
        log.warn(`AI model ${step.id} failed: ${error.status ?? error.name}`);
      }
    }
    return doubtful;
  };
}
