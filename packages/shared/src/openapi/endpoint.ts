import type { z } from 'zod';
import type { ErrorCode } from '../errors.js';

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

// bearer: the app's access token; admin: the `admin_session` cookie (SRS 5.3); refresh: the body
// carries the refresh token; livekit: LiveKit's signed webhook; none: public.
export type EndpointAuth = 'bearer' | 'admin' | 'refresh' | 'livekit' | 'none';

// One REST endpoint as the backend serves it (SRS 5.3). Schemas must be exports of
// @nezfocus/shared, so the document can name them; the backend's openapi.spec checks every
// controller route has exactly one entry here.
export type Endpoint = {
  method: HttpMethod;
  // As in the controller, `:param` style, without the /api/v1 prefix.
  path: string;
  summary: string;
  req?: readonly string[];
  auth?: EndpointAuth; // default bearer
  // Path params that are not Snowflake IDs (default for every `:param`).
  params?: Record<string, z.ZodType>;
  query?: z.ZodType;
  body?: z.ZodType;
  // The controller defaults a missing body.
  optionalBody?: boolean;
  // multipart/form-data upload instead of a JSON body.
  multipart?: boolean;
  status: number;
  response?: z.ZodType;
  errors: readonly ErrorCode[];
};

export const endpoints = (tag: string, list: readonly Endpoint[]) =>
  list.map((e) => ({ ...e, tag }));

export type TaggedEndpoint = Endpoint & { tag: string };
