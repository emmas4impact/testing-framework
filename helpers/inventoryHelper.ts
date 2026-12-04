import type { APIRequestContext } from '@playwright/test';
import { createInventoryRequest } from '../schemas/real-estate.schema';
import { readCollection, writeCollection } from './resources';

export function createInventoryHelper(request: APIRequestContext) {
  return {
    ...readCollection(request, '/inventories'),
    ...writeCollection(request, '/inventories', createInventoryRequest),
  };
}
