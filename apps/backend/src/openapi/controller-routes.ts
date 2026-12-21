import {
  HTTP_CODE_METADATA,
  METHOD_METADATA,
  PATH_METADATA,
} from '@nestjs/common/constants.js';
import { RequestMethod } from '@nestjs/common';
import { IS_PUBLIC } from '../modules/auth/auth.decorators.js';

export type ControllerRoute = {
  method: string;
  path: string;
  status: number;
  isPublic: boolean;
  isAdminPublic: boolean;
  where: string;
};

const join = (...parts: string[]) =>
  '/' +
  parts
    .flatMap((p) => p.split('/'))
    .filter(Boolean)
    .join('/');

// Reads the routes Nest would map from the decorators of these controller classes.
export function controllerRoutes(controllers: readonly Function[]) {
  const routes: ControllerRoute[] = [];
  for (const ctrl of controllers) {
    const base = (Reflect.getMetadata(PATH_METADATA, ctrl) as string) ?? '';
    const proto = ctrl.prototype as Record<string, unknown>;
    for (const key of Object.getOwnPropertyNames(proto)) {
      const handler = proto[key];
      if (typeof handler !== 'function' || key === 'constructor') continue;
      const method = Reflect.getMetadata(METHOD_METADATA, handler) as
        RequestMethod | undefined;
      const path = Reflect.getMetadata(PATH_METADATA, handler) as
        string | undefined;
      if (method === undefined || path === undefined) continue;
      const verb = RequestMethod[method].toLowerCase();
      routes.push({
        method: verb,
        path: join(base, path),
        status:
          (Reflect.getMetadata(HTTP_CODE_METADATA, handler) as number) ??
          (verb === 'post' ? 201 : 200),
        isPublic: Boolean(
          Reflect.getMetadata(IS_PUBLIC, handler) ??
          Reflect.getMetadata(IS_PUBLIC, ctrl),
        ),
        isAdminPublic: Boolean(
          Reflect.getMetadata('admin:public', handler) ??
          Reflect.getMetadata('admin:public', ctrl),
        ),
        where: `${ctrl.name}.${key}`,
      });
    }
  }
  return routes;
}
