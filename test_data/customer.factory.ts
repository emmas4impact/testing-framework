import { randomUUID } from 'node:crypto';

export function buildCustomerData() {
  const username = `playwright-${randomUUID()}`;

  return {
    registration: {
      name: 'Playwright',
      surname: 'Customer',
      username,
      email: `${username}@example.test`,
      password: randomUUID(),
    },
    contact: { employer: 'Test Company', phone: '+12025550100' },
  };
}
