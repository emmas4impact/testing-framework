import { test } from '../../../fixtures/api.fixture';
import { healthResponse } from '../../../schemas/real-estate.schema';
import { expectJson } from '../../../utils/assertions';

test.describe('Platform API smoke', () => {
  test('the gateway reports healthy', async ({ platformHelper }) => {
    await expectJson(await platformHelper.health(), 200, healthResponse);
  });
});
