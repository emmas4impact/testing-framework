import type { APIRequestContext } from '@playwright/test';
import { createPropertyRequest } from '../schemas/real-estate.schema';
import { readCollection, writeCollection } from './resources';

export function createPropertyHelper(request: APIRequestContext) {
  return {
    ...readCollection(request, '/properties'),
    ...writeCollection(request, '/properties', createPropertyRequest),
  };
}
