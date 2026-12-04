import type { APIRequestContext } from '@playwright/test';
import type { Query } from './resources';

export function createSearchHelper(request: APIRequestContext) {
  return {
    search: (params: Query) => request.get('/search', { params, maxRedirects: 0 }),
    availability: (params?: Query) => request.get('/search/availability', { params, maxRedirects: 0 }),
  };
}
