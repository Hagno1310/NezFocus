import { ErrorCode } from '@nezfocus/shared';
import { ApiError, createApiClient, NetworkError } from './client';

const reply = (
  status: number,
  body?: unknown,
  headers: Record<string, string> = {},
) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

describe('ApiClient (P4-A3.3)', () => {
  it('sends the session cookie to /api/v1 and returns the JSON body', async () => {
    const calls: [string, RequestInit][] = [];
    const api = createApiClient({
      fetch: async (url, init) => {
        calls.push([String(url), init!]);
        return reply(200, { ok: true });
      },
    });
    expect(await api.post('/admin/auth/login', { email: 'a@b.c' })).toEqual({
      ok: true,
    });
    const [url, init] = calls[0]!;
    expect(url).toBe('/api/v1/admin/auth/login');
    expect(init.credentials).toBe('include');
    expect(init.body).toBe('{"email":"a@b.c"}');
  });

  it('40100 hands the reason to the session state and still throws', async () => {
    const ended: (string | undefined)[] = [];
    const api = createApiClient({
      fetch: async () =>
        reply(401, {
          code: 40100,
          message: 'Admin session ended',
          reason: 'password_reset',
        }),
      onSessionEnded: (reason) => ended.push(reason),
    });
    const err = await api.get('/admin/auth/me').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).code).toBe(ErrorCode.TokenInvalid);
    expect(ended).toEqual(['password_reset']);
  });

  it('other errors keep their code and do not end the session', async () => {
    const ended: unknown[] = [];
    const api = createApiClient({
      fetch: async () =>
        reply(429, { code: 40029, message: 'Too many', retry_after: 2280 }),
      onSessionEnded: (r) => ended.push(r),
    });
    const err = (await api
      .post('/admin/auth/login')
      .catch((e: unknown) => e)) as ApiError;
    expect(err.code).toBe(ErrorCode.RateLimited);
    expect(err.body?.retry_after).toBe(2280);
    expect(ended).toEqual([]);
  });

  it('reports the server Date header, and no answer is a NetworkError', async () => {
    const dates: Date[] = [];
    const api = createApiClient({
      fetch: async () =>
        reply(204, undefined, { Date: 'Thu, 03 Dec 2026 01:00:00 GMT' }),
      onServerDate: (d) => dates.push(d),
    });
    await api.post('/admin/auth/logout');
    expect(dates).toEqual([new Date('2026-12-03T01:00:00Z')]);

    const offline = createApiClient({
      fetch: async () => {
        throw new TypeError('Failed to fetch');
      },
    });
    await expect(offline.get('/admin/auth/me')).rejects.toBeInstanceOf(
      NetworkError,
    );
  });
});
