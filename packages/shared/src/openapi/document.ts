import { z } from 'zod';
import { ErrorCode } from '../errors.js';
import type { TaggedEndpoint } from './endpoint.js';

type Json = Record<string, unknown>;
const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const INPUT = '__in';

const codeName = new Map<number, string>(
  Object.entries(ErrorCode).map(([name, code]) => [code, name]),
);

// Refs to `<name>__in` point at `<name>` where both sides look the same.
const remap = (value: unknown, same: Set<string>): unknown => {
  if (Array.isArray(value)) return value.map((v) => remap(v, same));
  if (!value || typeof value !== 'object') return value;
  const out: Json = {};
  for (const [k, v] of Object.entries(value)) {
    if (k === '$ref' && typeof v === 'string' && v.endsWith(INPUT)) {
      const name = v.slice('#/components/schemas/'.length, -INPUT.length);
      out[k] = same.has(name) ? `#/components/schemas/${name}` : v;
    } else out[k] = remap(v, same);
  }
  return out;
};

// Input sides never say `additionalProperties: false`; that alone is no reason for a second schema.
const loose = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(loose);
  if (!value || typeof value !== 'object') return value;
  const out: Json = {};
  for (const [k, v] of Object.entries(value))
    if (!(k === 'additionalProperties' && v === false)) out[k] = loose(v);
  return out;
};

// Only what the endpoints reach, so the file stays readable.
const reachable = (roots: unknown, schemas: Record<string, unknown>) => {
  const seen = new Set<string>();
  const walk = (value: unknown) => {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== 'object') return;
    for (const [k, v] of Object.entries(value)) {
      if (k === '$ref' && typeof v === 'string') {
        const name = v.slice('#/components/schemas/'.length);
        if (!seen.has(name) && name in schemas) {
          seen.add(name);
          walk(schemas[name]);
        }
      } else walk(v);
    }
  };
  walk(roots);
  return Object.fromEntries(
    Object.keys(schemas)
      .filter((n) => seen.has(n))
      .sort()
      .map((n) => [n, schemas[n]]),
  );
};

const clean = (schema: unknown) => {
  const { $schema: _s, $id: _i, ...rest } = schema as Json;
  return rest;
};

// Every zod export of @nezfocus/shared becomes a component, named as exported. A request side
// that differs from the response side (defaults, coerce, transform) gets `<name>__in`.
export function buildSchemas(exports: Record<string, unknown>) {
  const out = z.registry<{ id: string }>();
  const input = z.registry<{ id: string }>();
  const names = new Map<z.ZodType, string>();
  for (const [name, value] of Object.entries(exports).sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    if (!(value instanceof z.ZodType) || names.has(value)) continue;
    names.set(value, name);
    out.add(value, { id: name });
    input.add(value, { id: name + INPUT });
  }
  const uri = (id: string) => `#/components/schemas/${id}`;
  const options = { uri, unrepresentable: 'any', cycles: 'ref' } as const;
  const outSchemas = z.toJSONSchema(out, { ...options, io: 'output' })
    .schemas as Record<string, unknown>;
  const inSchemas = z.toJSONSchema(input, { ...options, io: 'input' })
    .schemas as Record<string, unknown>;

  const all = [...names.values()];
  const same = new Set(all);
  for (let changed = true; changed;) {
    changed = false;
    for (const name of same) {
      const a = JSON.stringify(loose(clean(outSchemas[name])));
      const b = JSON.stringify(
        loose(remap(clean(inSchemas[name + INPUT]), same)),
      );
      if (a !== b) {
        same.delete(name);
        changed = true;
      }
    }
  }
  const components: Record<string, unknown> = {};
  for (const name of all) {
    components[name] = clean(outSchemas[name]);
    if (!same.has(name))
      components[name + INPUT] = remap(clean(inSchemas[name + INPUT]), same);
  }
  const nameOf = (schema: z.ZodType, side: 'in' | 'out') => {
    const name = names.get(schema);
    if (!name) return undefined;
    return side === 'in' && !same.has(name) ? name + INPUT : name;
  };
  return { components, nameOf };
}

const statusOf = (code: number) => Math.floor(code / 100);

export function buildOpenApi(
  list: readonly TaggedEndpoint[],
  exports: Record<string, unknown>,
  info: { title: string; version: string; description: string },
) {
  const { components, nameOf } = buildSchemas(exports);
  const named = (schema: z.ZodType, side: 'in' | 'out', where: string) => {
    const name = nameOf(schema, side);
    if (!name)
      throw new Error(`${where}: schema is not an export of @nezfocus/shared`);
    return ref(name);
  };
  // Query fields may be written inline; a named field still becomes a $ref.
  const field = (schema: z.ZodType) => {
    const name = nameOf(schema, 'in');
    return name
      ? ref(name)
      : clean(z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' }));
  };

  const paths: Record<string, Record<string, unknown>> = {};
  for (const e of list) {
    const where = `${e.method.toUpperCase()} ${e.path}`;
    const parameters: unknown[] = [];
    const path = e.path.replace(/:(\w+)/g, (_, name: string) => {
      const schema = e.params?.[name];
      parameters.push({
        name,
        in: 'path',
        required: true,
        schema: schema ? field(schema) : ref('SnowflakeId'),
      });
      return `{${name}}`;
    });
    if (e.query) {
      const shape = (e.query as z.ZodObject).shape as
        Record<string, z.ZodType> | undefined;
      if (!shape) throw new Error(`${where}: query must be a z.object`);
      for (const [name, schema] of Object.entries(shape))
        parameters.push({
          name,
          in: 'query',
          required: !schema.safeParse(undefined).success,
          schema: field(schema),
        });
    }

    const responses: Record<string, unknown> = {
      [e.status]: e.response
        ? {
            description: 'OK',
            content: {
              'application/json': {
                schema: named(e.response, 'out', where),
              },
            },
          }
        : { description: 'No content' },
    };
    const auth = e.auth ?? 'bearer';
    // Every bearer / admin route can answer 40100; every route with input, 40001.
    const implicit = [
      ...(auth === 'bearer' || auth === 'admin'
        ? [ErrorCode.TokenInvalid]
        : []),
      // REQ-ADMIN-01 AC5: an app token on an admin route answers as if there were no route.
      ...(auth === 'admin' ? [ErrorCode.NotFound] : []),
      ...(e.body || e.query || parameters.length
        ? [ErrorCode.ValidationError]
        : []),
    ];
    const byStatus = new Map<number, number[]>();
    for (const code of [...new Set([...implicit, ...e.errors])].sort(
      (a, b) => a - b,
    ))
      byStatus.set(statusOf(code), [
        ...(byStatus.get(statusOf(code)) ?? []),
        code,
      ]);
    for (const [status, codes] of byStatus)
      responses[status] = {
        description: codes
          .map((c) => `${c} ${codeName.get(c) ?? ''}`.trim())
          .join(', '),
        content: { 'application/json': { schema: ref('ApiErrorBody') } },
      };

    paths[path] ??= {};
    paths[path][e.method] = {
      tags: [e.tag],
      summary: e.summary,
      ...(e.req?.length ? { description: e.req.join(', ') } : {}),
      operationId: `${e.method}${path.replace(/[^A-Za-z0-9]+(\w)?/g, (_, c?: string) => c?.toUpperCase() ?? '')}`,
      ...(auth === 'none' || auth === 'refresh' || auth === 'livekit'
        ? { security: [] }
        : auth === 'admin'
          ? { security: [{ adminSession: [] }] }
          : {}),
      ...(parameters.length ? { parameters } : {}),
      ...(e.body
        ? {
            requestBody: {
              required: !e.optionalBody,
              content: {
                [e.multipart ? 'multipart/form-data' : 'application/json']: {
                  schema: named(e.body, 'in', where),
                },
              },
            },
          }
        : {}),
      responses,
    };
  }

  return {
    openapi: '3.1.0',
    info,
    servers: [{ url: '/api/v1' }],
    security: [{ bearer: [] }],
    tags: [...new Set(list.map((e) => e.tag))].map((name) => ({ name })),
    paths,
    components: {
      schemas: reachable([paths, ref('ApiErrorBody')], components),
      securitySchemes: {
        bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        adminSession: { type: 'apiKey', in: 'cookie', name: 'admin_session' },
      },
    },
  };
}
