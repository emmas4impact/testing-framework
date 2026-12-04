import type { APIRequestContext } from '@playwright/test';
import { createPriceRequest } from '../schemas/real-estate.schema';
import { readCollection, writeCollection } from './resources';

export function createPricingHelper(request: APIRequestContext) {
  return {
    ...readCollection(request, '/prices'),
    ...writeCollection(request, '/prices', createPriceRequest),
  };
}
