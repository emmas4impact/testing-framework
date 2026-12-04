import { randomUUID } from 'node:crypto';
import type { ListingType } from '../schemas/real-estate.schema';

export function buildPropertyData(listingType: ListingType) {
  const price = listingType === 'rent'
    ? { type: 'rent', amount: 1250, currency: 'EUR' }
    : { type: 'sale', amount: 250_000, currency: 'EUR' };

  return {
    property: {
      type: 'apartment',
      category: 'residential',
      region: 'Helsinki',
      district: 'Playwright',
    },
    inventory: { quantity: 1, availableQuantity: 1 },
    price,
    listing: { listingType, title: `Playwright ${listingType} ${randomUUID()}`, rating: 0 },
  } as const;
}
