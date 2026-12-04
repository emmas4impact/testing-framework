import type { APIRequestContext } from '@playwright/test';
import { readHealth } from './resources';

export function createPlatformHelper(request: APIRequestContext) {
  return {
    health: () => readHealth(request),
    openApi: () => request.get('/openapi.json', { maxRedirects: 0 }),
  };
}
