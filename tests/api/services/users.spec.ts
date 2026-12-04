import { test } from '../../../fixtures/api.fixture';
import { expectStatus } from '../../../utils/assertions';

test.describe('Direct users service', () => {
  test('requires a user session to read the current profile', { tag: '@users' }, async ({ userHelper }) => {
    expectStatus(await userHelper.me(), 401);
  });
});
