import { expect, test } from '../../../fixtures/api.fixture';
import { listingResponse, listingsPageResponse } from '../../../schemas/real-estate.schema';
import { expectJson, expectStatus } from '../../../utils/assertions';

test.describe('Direct listings service', () => {
  test('returns a page without the platform gateway', { tag: '@listings' }, async ({ listingHelper }) => {
    const response = await listingHelper.list({ page: 1, limit: 2 });
    const { data, meta } = await expectJson(response, 200, listingsPageResponse);

    expect(meta).toMatchObject({ page: 1, limit: 2 });
    expect(data.length).toBeLessThanOrEqual(2);
  });

  test('creates, reads, updates, and deletes a rental listing', { tag: '@listings' }, async ({
    listingHelper, availableProperty, createResource,
  }) => {
    const { propertyId, listing, price } = availableProperty;
    const updatedTitle = `${listing.title} (updated)`;

    const id = await test.step('Create a rental listing', () =>
      createResource(listingHelper, { ...listing, propertyId }),
    );
    const expectedListing = { id, propertyId, title: listing.title, listingType: 'rent', price: price.amount };

    await test.step('Read the saved rental listing', async () => {
      const saved = await expectJson(await listingHelper.get(id), 200, listingResponse);
      expect(saved).toMatchObject(expectedListing);
    });

    await test.step('Update the title and verify it was persisted', async () => {
      const updated = await expectJson(await listingHelper.update(id, { title: updatedTitle }), 200, listingResponse);
      expect(updated).toMatchObject({ id, title: updatedTitle });

      const saved = await expectJson(await listingHelper.get(id), 200, listingResponse);
      expect(saved).toMatchObject({ ...expectedListing, title: updatedTitle });
    });

    await test.step('Delete the listing and verify it can no longer be fetched', async () => {
      expectStatus(await listingHelper.remove(id), 204);
      expectStatus(await listingHelper.get(id), 404);
    });
  });
});
