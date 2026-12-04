import { expect, test } from '../../../fixtures/api.fixture';
import { listingsPageResponse } from '../../../schemas/real-estate.schema';
import { expectJson } from '../../../utils/assertions';

test.describe('Listings API integration', () => {
  test('the gateway returns a page of listings from PostgreSQL', async ({ listingHelper }) => {
    const response = await listingHelper.list({ page: 1, limit: 2 });
    const { data, meta } = await expectJson(response, 200, listingsPageResponse);

    expect(data.length).toBeLessThanOrEqual(2);
    expect(meta).toMatchObject({ page: 1, limit: 2 });
  });
});
