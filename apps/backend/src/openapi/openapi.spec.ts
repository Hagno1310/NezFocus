/// <reference types="vite/client" />
import { existsSync, readFileSync } from 'node:fs';
import { allEndpoints, openApiDocument } from '@nezfocus/shared/openapi';
import { controllerRoutes } from './controller-routes.js';
import { OPENAPI_FILE, openApiJson } from './openapi-file.js';

// Served outside /api/v1 (configure-app.ts) or not mounted: not part of the REST API.
const NOT_API = [
  'InvitePageController',
  'LegalPageController',
  'ExampleController',
];

const controllers = Object.values(
  import.meta.glob<Record<string, unknown>>('../modules/**/*.controller.ts', {
    eager: true,
  }),
)
  .flatMap((m) => Object.values(m))
  .filter(
    (v): v is Function =>
      typeof v === 'function' &&
      Reflect.hasMetadata('path', v) &&
      !NOT_API.includes(v.name),
  );
const routes = controllerRoutes(controllers);
const key = (r: { method: string; path: string }) =>
  `${r.method.toUpperCase()} ${r.path}`;

// SRS 9.6 DoD 2: every endpoint is in the OpenAPI document, and the document in the repo is current.
describe('OpenAPI (SRS 5.3, #184)', () => {
  it('reads the controllers', () => {
    expect(routes.length).toBeGreaterThan(100);
  });

  it('every controller route has exactly one registry entry, and every entry a route', () => {
    const registered = allEndpoints.map(key);
    expect(registered.filter((k, i) => registered.indexOf(k) !== i)).toEqual(
      [],
    );
    expect(routes.map(key).filter((k) => !registered.includes(k))).toEqual([]);
    const served = routes.map(key);
    expect(registered.filter((k) => !served.includes(k))).toEqual([]);
  });

  it('status and auth match the controller', () => {
    const wrong: string[] = [];
    for (const r of routes) {
      const e = allEndpoints.find((x) => key(x) === key(r));
      if (!e) continue;
      const auth = e.auth ?? 'bearer';
      const expected = r.path.startsWith('/admin')
        ? r.isAdminPublic
          ? ['none']
          : ['admin']
        : r.isPublic
          ? ['none', 'refresh', 'livekit']
          : ['bearer'];
      if (!expected.includes(auth))
        wrong.push(
          `${key(r)} (${r.where}): auth ${auth}, controller says ${expected.join('/')}`,
        );
      // A @Res() redirect: Nest's metadata still says 200.
      if (e.status !== r.status && e.status !== 302)
        wrong.push(
          `${key(r)} (${r.where}): status ${e.status}, controller says ${r.status}`,
        );
    }
    expect(wrong).toEqual([]);
  });

  it('docs/api/openapi.json is up to date (pnpm --filter backend openapi)', () => {
    expect(existsSync(OPENAPI_FILE)).toBe(true);
    expect(readFileSync(OPENAPI_FILE, 'utf8').replace(/\r\n/g, '\n')).toBe(
      openApiJson(openApiDocument()),
    );
  });
});
