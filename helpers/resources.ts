import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ZodType } from 'zod';

export type Query = Record<string, string | number | boolean>;

export interface WritableResource<Payload> {
  create(payload: Payload): Promise<APIResponse>;
  remove(id: string): Promise<APIResponse>;
}

export function resourcePath(collection: string, id: string): string {
  return `${collection}/${encodeURIComponent(id)}`;
}

export function readHealth(request: APIRequestContext): Promise<APIResponse> {
  return request.get('/health', { maxRedirects: 0 });
}

export function readCollection(request: APIRequestContext, collection: string) {
  return {
    list: (params?: Query) => request.get(collection, { params, maxRedirects: 0 }),
    get: (id: string) => request.get(resourcePath(collection, id), { maxRedirects: 0 }),
  };
}

export function writeCollection<Payload>(
  request: APIRequestContext,
  collection: string,
  schema: ZodType<Payload>,
): WritableResource<Payload> {
  return {
    create: (payload) => request.post(collection, {
      data: schema.parse(payload),
      maxRedirects: 0,
    }),
    remove: (id) => request.delete(resourcePath(collection, id), {
      maxRedirects: 0,
      timeout: 5000,
    }),
  };
}
