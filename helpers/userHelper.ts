import type { APIRequestContext } from '@playwright/test';
import type { z } from 'zod';
import { registerUserRequest } from '../schemas/real-estate.schema';
import { readCollection } from './resources';

export function createUserHelper(request: APIRequestContext) {
  return {
    ...readCollection(request, '/users'),
    register: (data: z.input<typeof registerUserRequest>) => request.post('/users/register', {
      data: registerUserRequest.parse(data),
      maxRedirects: 0,
    }),
    login: (data: { email: string; password: string }) =>
      request.post('/users/login', { data, maxRedirects: 0 }),
    me: (accessToken?: string) => request.get('/users/me', {
      headers: accessToken ? { authorization: `Bearer ${accessToken}` } : undefined,
      maxRedirects: 0,
    }),
    logout: (session: { accessToken: string; refreshToken: string }) => request.post('/users/logout', {
      headers: { authorization: `Bearer ${session.accessToken}` },
      data: { refreshToken: session.refreshToken },
      maxRedirects: 0,
    }),
  };
}
