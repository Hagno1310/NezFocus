import { ApiErrorBody, ErrorCode } from '@nezfocus/shared';

// Same origin as the page (vite proxy in dev, Caddy in production).
export const API_BASE = '/api/v1';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody | null,
  ) {
    super(body?.message ?? `HTTP ${status}`);
  }

  get code(): number | undefined {
    return this.body?.code;
  }
}

// No answer at all (offline, backend down): the screens say "Không kết nối được máy chủ…".
export class NetworkError extends Error {}

export type ApiClientOptions = {
  baseUrl?: string;
  fetch?: typeof fetch;
  // 40100 from any call: the session state sends the admin to sign-in with this reason
  // (P4-A3.4 shows the screen).
  onSessionEnded?: (reason: string | undefined) => void;
  // Every response's Date header, to read expires_at in server time (spec W4 B2).
  onServerDate?: (date: Date) => void;
};

export type ApiClient = ReturnType<typeof createApiClient>;

export function createApiClient({
  baseUrl = API_BASE,
  fetch: doFetch = (...args) => globalThis.fetch(...args),
  onSessionEnded,
  onServerDate,
}: ApiClientOptions = {}) {
  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<T> {
    let res: Response;
    try {
      res = await doFetch(`${baseUrl}${path}`, {
        method,
        // SRS 5.3: the admin session is the HttpOnly `admin_session` cookie.
        credentials: 'include',
        headers:
          body === undefined
            ? undefined
            : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new NetworkError('No response from the server');
    }

    const date = res.headers.get('Date');
    if (date && onServerDate) onServerDate(new Date(date));

    if (res.status === 204) return undefined as T;
    const json: unknown = await res.json().catch(() => null);
    if (res.ok) return json as T;

    const parsed = ApiErrorBody.safeParse(json);
    const error = new ApiError(res.status, parsed.success ? parsed.data : null);
    if (error.code === ErrorCode.TokenInvalid)
      onSessionEnded?.(error.body?.reason);
    throw error;
  }

  return {
    get: <T>(path: string) => request<T>('GET', path),
    post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
    patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
    delete: <T>(path: string) => request<T>('DELETE', path),
  };
}
