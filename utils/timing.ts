import { performance } from 'node:perf_hooks';

export async function measureDuration<T>(operation: () => Promise<T>) {
  const started = performance.now();
  const result = await operation();

  return { result, durationMs: performance.now() - started };
}
