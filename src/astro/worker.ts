import { runJob, type Job } from './jobs';

self.onmessage = (event: MessageEvent<{ id: number; job: Job }>) => {
  const { id, job } = event.data;
  self.postMessage({ id, result: runJob(job) });
};
