import { runJob, type Job, type JobResult } from './jobs';

let worker: Worker | null | undefined;
let nextId = 0;
const waiting = new Map<number, { job: Job; resolve: (result: unknown) => void }>();

function start(): Worker | null {
  try {
    const created = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    created.onmessage = (event: MessageEvent<{ id: number; result: unknown }>) => {
      waiting.get(event.data.id)?.resolve(event.data.result);
      waiting.delete(event.data.id);
    };
    // If the worker cannot run here, finish its queue on the main thread and stop using it.
    created.onerror = () => {
      worker = null;
      for (const { job, resolve } of waiting.values()) resolve(runJob(job));
      waiting.clear();
    };
    return created;
  } catch {
    return null;
  }
}

export function inBackground<J extends Job>(job: J): Promise<JobResult<J>> {
  if (worker === undefined) worker = start();
  if (!worker) return Promise.resolve(runJob(job) as JobResult<J>);
  const id = ++nextId;
  return new Promise((resolve) => {
    waiting.set(id, { job, resolve: resolve as (result: unknown) => void });
    worker!.postMessage({ id, job });
  });
}
