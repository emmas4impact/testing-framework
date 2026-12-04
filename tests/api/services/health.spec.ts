import { services } from '../../../config/environment';
import { expect, test } from '../../../fixtures/api.fixture';
import { serviceHealthResponse } from '../../../schemas/real-estate.schema';
import { expectJson } from '../../../utils/assertions';

test.describe('Direct service health', () => {
  for (const service of services) {
    test(`${service} reports its own health`, { tag: `@${service}` }, async ({ serviceHealth }) => {
      const health = await expectJson(await serviceHealth(service), 200, serviceHealthResponse);

      expect(health.service).toBe(service);
    });
  }
});
