import { expect, test } from '../../../fixtures/api.fixture';
import {
  inventoryResponse,
  listingResponse,
  listingTenantsResponse,
  listingTypes,
  propertyResponse,
} from '../../../schemas/real-estate.schema';
import { expectJson } from '../../../utils/assertions';

for (const listingType of listingTypes) {
  test.describe(listingType === 'rent' ? 'Rent a property' : 'Record a property sale', () => {
    test.use({ listingType });

    test('records the customer as a tenant and consumes one available unit', async ({
      availableProperty, registerCustomer, listingHelper, tenantHelper, inventoryHelper, propertyHelper, createResource,
    }) => {
      const { propertyId, inventoryId, listing, price } = availableProperty;
      const listingId = await test.step('Publish the property at its configured price', async () => {
        const id = await createResource(listingHelper, { ...listing, propertyId });
        const published = await expectJson(await listingHelper.get(id), 200, listingResponse);

        expect(published).toMatchObject({ id, propertyId, listingType, title: listing.title, price: price.amount });
        return id;
      });

      const customer = await test.step('Register and sign in the customer', registerCustomer);
      const { name, surname, email } = customer.profile;
      const tenantId = await test.step('Record the signed-in customer for the listing', () =>
        createResource(tenantHelper, { name, surname, email, ...customer.contact, listingId, listingType }),
      );

      await test.step('Verify the tenant is linked to the published listing', async () => {
        const { data, meta } = await expectJson(await tenantHelper.forListing(listingId), 200, listingTenantsResponse);

        expect(meta.count).toBe(1);
        expect(data).toMatchObject([{
          tenant_info: { id: tenantId, listingId, name, surname, email },
          listing: { id: listingId, propertyId, listingType, price: price.amount },
        }]);
      });

      await test.step('Verify the only unit was consumed and the property is unavailable', async () => {
        const inventory = await expectJson(await inventoryHelper.get(inventoryId), 200, inventoryResponse);
        const property = await expectJson(await propertyHelper.get(propertyId), 200, propertyResponse);

        expect(inventory).toMatchObject({ id: inventoryId, propertyId, quantity: 1, availableQuantity: 0 });
        expect(property.availability).toBe(false);
      });
    });
  });
}
