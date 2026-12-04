import type { APIRequestContext } from '@playwright/test';
import { createTenantRequest } from '../schemas/real-estate.schema';
import { readCollection, resourcePath, writeCollection } from './resources';

export function createTenantHelper(request: APIRequestContext) {
  return {
    ...readCollection(request, '/tenants'),
    ...writeCollection(request, '/tenants', createTenantRequest),
    forListing: (listingId: string) => request.get(resourcePath('/tenants/listing', listingId), {
      maxRedirects: 0,
    }),
  };
}
