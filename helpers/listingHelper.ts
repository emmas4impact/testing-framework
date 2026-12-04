import type { APIRequestContext } from '@playwright/test';
import type { z } from 'zod';
import { createListingRequest, updateListingRequest } from '../schemas/real-estate.schema';
import { readCollection, resourcePath, writeCollection } from './resources';

export function createListingHelper(request: APIRequestContext) {
  const collection = '/listings';

  return {
    ...readCollection(request, collection),
    ...writeCollection(request, collection, createListingRequest),
    update: (id: string, payload: z.input<typeof updateListingRequest>) =>
      request.put(resourcePath(collection, id), {
        data: updateListingRequest.parse(payload),
        maxRedirects: 0,
      }),
  };
}
