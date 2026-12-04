import { z } from 'zod';

export const identifierResponse = z.object({ id: z.uuid() });

export const serviceHealthResponse = z.object({
  status: z.literal('ok'),
  service: z.string(),
});

export const healthResponse = serviceHealthResponse.extend({ service: z.literal('platform') });

export const listingTypes = ['rent', 'sales'] as const;
export type ListingType = (typeof listingTypes)[number];

export const inventoryResponse = identifierResponse.extend({
  propertyId: z.uuid(),
  quantity: z.number().int().nonnegative(),
  availableQuantity: z.number().int().nonnegative(),
});

export const propertyResponse = identifierResponse.extend({
  availability: z.boolean(),
  inventory: z.array(inventoryResponse),
  prices: z.array(identifierResponse.extend({
    propertyId: z.uuid(),
    type: z.string(),
    amount: z.number(),
    currency: z.string(),
  })),
});

export const listingResponse = identifierResponse.extend({
  propertyId: z.uuid().nullable(),
  listingType: z.enum(listingTypes),
  title: z.string(),
  price: z.number(),
});

export const listingsPageResponse = z.object({
  data: z.array(listingResponse),
  meta: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
  }),
});

export const createPropertyRequest = z.looseObject({
  type: z.string().min(1),
  category: z.string().min(1),
  region: z.string().min(1),
  district: z.string().min(1),
});

export const createInventoryRequest = z.looseObject({
  propertyId: z.uuid(),
  quantity: z.number().int().optional(),
  availableQuantity: z.number().int().optional(),
});

export const createPriceRequest = z.looseObject({
  propertyId: z.uuid(),
  type: z.string().optional(),
  amount: z.number(),
  currency: z.string().optional(),
});

export const createListingRequest = z.looseObject({
  propertyId: z.uuid(),
  listingType: z.enum(listingTypes),
  title: z.string().optional(),
  rating: z.number().optional(),
});

export const updateListingRequest = createListingRequest.partial().extend({
  price: z.number().optional(),
  description: z.string().optional(),
});

const customerIdentity = z.object({
  name: z.string().min(1),
  surname: z.string().min(1),
  email: z.email(),
});

export const registerUserRequest = customerIdentity.extend({
  username: z.string().min(1),
  password: z.string().min(7),
});

export const userResponse = customerIdentity.extend({ id: z.uuid(), role: z.string() });

export const loginResponse = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export const createTenantRequest = customerIdentity.extend({
  employer: z.string().min(1),
  phone: z.string().min(1),
  listingId: z.uuid(),
  listingType: z.enum(listingTypes),
});

const tenantResponse = customerIdentity.extend({
  id: z.uuid(),
  listingId: z.uuid(),
});

export const listingTenantsResponse = z.object({
  data: z.array(z.object({ tenant_info: tenantResponse, listing: listingResponse })),
  meta: z.object({ count: z.number().int().nonnegative() }),
});
