import { readApiLatencyBudget } from '../../../config/environment';
import { expect, test } from '../../../fixtures/api.fixture';
import { expectStatus } from '../../../utils/assertions';
import { measureDuration } from '../../../utils/timing';

test.describe('Listings API response time', () => {
  test('a listings page meets the latency budget', async ({ listingHelper }) => {
    const budget = readApiLatencyBudget();
    const { result: response, durationMs } = await measureDuration(() =>
      listingHelper.list({ page: 1, limit: 20 }),
    );

    expectStatus(response, 200);
    expect(durationMs, 'GET /listings response time in ms').toBeLessThanOrEqual(budget);
  });
});
