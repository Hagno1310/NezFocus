import { z } from 'zod';
import {
  DefinedPermissionBitmap,
  PermissionBitmap,
  parsePermissionBitmap,
  type PermissionRole,
} from '../permissions/permissions.js';
import { SnowflakeId } from '../snowflake.js';
import { ROLE_COLORS } from './role-colors.js';
import { RoleName } from './role-names.js';

// Paths are relative to /api/v1 (SRS 5.3 Role). Hierarchy (8.5.2): a caller who is not the
// Owner only touches roles below their highest role and only grants bits they have;
// ADMINISTRATOR does not skip it.
export const RoleRoutes = {
  // REQ-ROLE-01 · GET: RoleListResponse, 40401 · POST: 201 RoleResponse, 40001 (name; MAX_ROLES), 40302, 40401
  list: '/servers/:id/roles',
  // REQ-ROLE-01 · 204 · 40001 (@everyone), 40301 (to or above own highest), 40302, 40401; route before byId
  positions: '/servers/:id/roles/positions',
  // REQ-ROLE-01 · PATCH: RoleResponse · DELETE: 204 · 40001 (name; @everyone), 40301, 40302 (bit not held), 40401
  byId: '/servers/:id/roles/:roleId',
} as const;

// REQ-ROLE-01: at most 250 roles per server, @everyone included.
export const MAX_ROLES_PER_SERVER = 250;

// 0 = no colour.
const RoleColor = z
  .number()
  .int()
  .refine(
    (c) => c === 0 || (ROLE_COLORS as readonly number[]).includes(c),
    'not a role colour',
  );

// REQ-ROLE-01: name, permissions, is_mentionable and colour (CR-34); hoist is v1.x and never
// sent.
export const RoleResponse = z.object({
  id: SnowflakeId, // @everyone has the server's id
  name: z.string(),
  permissions: PermissionBitmap,
  position: z.number().int(), // @everyone = 0, higher = more senior
  is_mentionable: z.boolean(),
  color: z.number().int().optional(), // a server older than CR-34 leaves it out
});
export type RoleResponse = z.infer<typeof RoleResponse>;

// S-SET-02 `list`: highest first, @everyone last, with "2 người"; events carry no count.
export const RoleListResponse = z.array(
  RoleResponse.extend({ member_count: z.number().int() }),
);
export type RoleListResponse = z.infer<typeof RoleListResponse>;

// A new role starts with newRolePermissions and sits right below the creator's highest role
// (the Owner or someone with no role: at the top).
export const CreateRoleRequest = z.object({
  name: RoleName,
  color: RoleColor.optional(),
});
export type CreateRoleRequest = z.infer<typeof CreateRoleRequest>;

// `permissions` is the whole bitmap; the backend keeps the hidden bits (keepHiddenPermissions).
export const UpdateRoleRequest = z
  .object({
    name: RoleName.optional(),
    permissions: DefinedPermissionBitmap.optional(),
    is_mentionable: z.boolean().optional(),
    color: RoleColor.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, 'nothing to update');
export type UpdateRoleRequest = z.infer<typeof UpdateRoleRequest>;

// @everyone stays at 0, so every listed role goes to 1 or above.
export const UpdateRolePositionsRequest = z
  .array(z.object({ id: SnowflakeId, position: z.number().int().min(1) }))
  .min(1)
  .refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length, {
    message: 'a role is listed twice',
  });
export type UpdateRolePositionsRequest = z.infer<
  typeof UpdateRolePositionsRequest
>;

// SERVER_ROLE_CREATE / SERVER_ROLE_UPDATE (one per moved role on a reorder) to the members.
export const ServerRoleEvent = z.object({
  server_id: SnowflakeId,
  role: RoleResponse,
});
export type ServerRoleEvent = z.infer<typeof ServerRoleEvent>;

export const ServerRoleDeleted = z.object({
  server_id: SnowflakeId,
  role_id: SnowflakeId,
});
export type ServerRoleDeleted = z.infer<typeof ServerRoleDeleted>;

// The calculator's input (P0-6 #53) from what the API sends.
export const toPermissionRole = (r: RoleResponse): PermissionRole => ({
  id: r.id,
  permissions: parsePermissionBitmap(r.permissions),
  position: r.position,
});
