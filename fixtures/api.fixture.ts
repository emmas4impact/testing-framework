import { expect, test as base, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { z } from 'zod';
import { apiKey, serviceBaseURL, type Service } from '../config/environment';
import { createInventoryHelper } from '../helpers/inventoryHelper';
import { createListingHelper } from '../helpers/listingHelper';
import { createPlatformHelper } from '../helpers/platformHelper';
import { createPricingHelper } from '../helpers/pricingHelper';
import { createPropertyHelper } from '../helpers/propertyHelper';
import { readHealth, type WritableResource } from '../helpers/resources';
import { createSearchHelper } from '../helpers/searchHelper';
import { createTenantHelper } from '../helpers/tenantHelper';
import { createUserHelper } from '../helpers/userHelper';
import { identifierResponse, loginResponse, propertyResponse, userResponse, type ListingType } from '../schemas/real-estate.schema';
import { buildCustomerData } from '../test_data/customer.factory';
import { buildPropertyData } from '../test_data/property.factory';
import { expectJson, expectStatus } from '../utils/assertions';
import { runCleanup } from '../utils/cleanup';

type CreateResource = <Payload>(client: WritableResource<Payload>, payload: Payload) => Promise<string>;
type ServiceRequest = (service: Service) => Promise<APIRequestContext>;
type PropertyData = ReturnType<typeof buildPropertyData>;
type AvailableProperty = {
  propertyId: string;
  inventoryId: string;
  listing: PropertyData['listing'];
  price: PropertyData['price'];
};
type Customer = {
  profile: z.output<typeof userResponse>;
  contact: ReturnType<typeof buildCustomerData>['contact'];
};

export type ApiFixtureOptions = {
  directServices: boolean;
  listingType: ListingType;
};

type ApiFixtures = ApiFixtureOptions & {
  serviceRequest: ServiceRequest;
  serviceHealth: (service: Service) => Promise<APIResponse>;
  inventoryHelper: ReturnType<typeof createInventoryHelper>;
  listingHelper: ReturnType<typeof createListingHelper>;
  platformHelper: ReturnType<typeof createPlatformHelper>;
  pricingHelper: ReturnType<typeof createPricingHelper>;
  propertyHelper: ReturnType<typeof createPropertyHelper>;
  searchHelper: ReturnType<typeof createSearchHelper>;
  tenantHelper: ReturnType<typeof createTenantHelper>;
  userHelper: ReturnType<typeof createUserHelper>;
  createResource: CreateResource;
  availableProperty: AvailableProperty;
  registerCustomer: () => Promise<Customer>;
};

function serviceFixture<Helper>(service: Service, createHelper: (request: APIRequestContext) => Helper) {
  return async ({ serviceRequest }: { serviceRequest: ServiceRequest }, use: (helper: Helper) => Promise<void>) => {
    await use(createHelper(await serviceRequest(service)));
  };
}

export const test = base.extend<ApiFixtures>({
  directServices: [false, { option: true }],
  listingType: ['rent', { option: true }],

  serviceRequest: async ({ directServices, playwright, request }, use) => {
    if (!directServices) {
      await use(async () => request);
      return;
    }

    const contexts = new Map<Service, Promise<APIRequestContext>>();
    const cleanup: Array<() => Promise<void>> = [];

    try {
      await use((service) => {
        const existing = contexts.get(service);
        if (existing) return existing;

        const context = playwright.request.newContext({
          baseURL: serviceBaseURL(service),
          extraHTTPHeaders: apiKey ? { 'bg-api-key': apiKey } : undefined,
        }).then((directRequest) => {
          cleanup.push(() => directRequest.dispose());
          return directRequest;
        });
        contexts.set(service, context);
        return context;
      });
    } finally {
      await runCleanup(cleanup);
    }
  },

  serviceHealth: async ({ serviceRequest }, use) => {
    await use(async (service) => readHealth(await serviceRequest(service)));
  },

  inventoryHelper: serviceFixture('inventory', createInventoryHelper),
  listingHelper: serviceFixture('listings', createListingHelper),
  platformHelper: serviceFixture('platform', createPlatformHelper),
  pricingHelper: serviceFixture('price', createPricingHelper),
  propertyHelper: serviceFixture('property', createPropertyHelper),
  searchHelper: serviceFixture('search', createSearchHelper),
  tenantHelper: serviceFixture('tenants', createTenantHelper),
  userHelper: serviceFixture('users', createUserHelper),

  // Keep the request contexts alive through resource teardown.
  createResource: [async ({ serviceRequest: _serviceRequest }, use) => {
    const cleanup: Array<() => Promise<void>> = [];

    try {
      await use(async (client, payload) => {
        const response = await client.create(payload);
        const { id } = await expectJson(response, 201, identifierResponse);
        cleanup.push(async () => {
          const deletion = await client.remove(id);
          if (deletion.status() !== 404) expectStatus(deletion, 204);
        });
        return id;
      });
    } finally {
      await runCleanup(cleanup);
    }
  }, { timeout: 30_000 }],

  availableProperty: async ({ listingType, propertyHelper, inventoryHelper, pricingHelper, createResource }, use) => {
    const data = buildPropertyData(listingType);
    const propertyId = await createResource(propertyHelper, data.property);
    const inventoryId = await createResource(inventoryHelper, { ...data.inventory, propertyId });
    const priceId = await createResource(pricingHelper, { ...data.price, propertyId });

    const property = await expectJson(await propertyHelper.get(propertyId), 200, propertyResponse);
    expect(
      property.availability,
      'The seeded property is unavailable. Check that property and inventory use the same test stack.',
    ).toBe(true);
    expect(property.inventory).toContainEqual({ id: inventoryId, propertyId, ...data.inventory });
    expect(property.prices).toContainEqual({ id: priceId, propertyId, ...data.price });

    await use({ propertyId, inventoryId, listing: data.listing, price: data.price });
  },

  registerCustomer: async ({ userHelper }, use) => {
    const cleanup: Array<() => Promise<void>> = [];

    try {
      await use(async () => {
        const { registration, contact } = buildCustomerData();
        const registered = await expectJson(await userHelper.register(registration), 201, userResponse);
        const { email, password } = registration;
        const session = await expectJson(await userHelper.login({ email, password }), 200, loginResponse);
        cleanup.push(async () => {
          expectStatus(await userHelper.logout(session), 200);
        });

        const profile = await expectJson(await userHelper.me(session.accessToken), 200, userResponse);
        expect(profile).toMatchObject({
          id: registered.id,
          name: registration.name,
          surname: registration.surname,
          email,
          role: 'user',
        });
        return { profile, contact };
      });
    } finally {
      await runCleanup(cleanup);
    }
  },
});

export { expect };
