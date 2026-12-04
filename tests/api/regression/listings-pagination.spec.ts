import { expect, test } from '../../../fixtures/api.fixture';
import { listingsPageResponse } from '../../../schemas/real-estate.schema';
import { expectJson } from '../../../utils/assertions';

test.describe('Listings pagination', () => {
  test('raises page zero to one and caps an oversized page at 100 listings', async ({ listingHelper }) => {
    const response = await listingHelper.list({ page: 0, limit: 101 });
    const { data, meta } = await expectJson(response, 200, listingsPageResponse);

    expect(meta).toMatchObject({ page: 1, limit: 100 });
    expect(data.length).toBeLessThanOrEqual(100);
  });
});
