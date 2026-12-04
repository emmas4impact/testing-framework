import { expect, type APIResponse } from '@playwright/test';
import type { ZodType } from 'zod';

export function expectStatus(response: APIResponse, status: number): void {
  expect(response.status(), `HTTP status for ${new URL(response.url()).pathname}`).toBe(status);
}

export async function expectJson<T>(
  response: APIResponse,
  status: number,
  schema: ZodType<T>,
): Promise<T> {
  expectStatus(response, status);
  const parsed = schema.safeParse(await response.json());

  if (!parsed.success) {
    const issues = parsed.error.issues.map(({ path, message }) =>
      `${path.join('.') || 'body'}: ${message}`,
    );
    throw new Error(`${new URL(response.url()).pathname} response failed validation:\n${issues.join('\n')}`);
  }

  return parsed.data;
}
