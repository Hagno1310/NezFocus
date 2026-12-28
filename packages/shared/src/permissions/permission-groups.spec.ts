import { describe, expect, it } from 'vitest';
import {
  HIDDEN_ROLE_PERMISSIONS,
  ROLE_PERMISSION_GROUPS,
  keepHiddenPermissions,
  newRolePermissions,
} from './permission-groups.js';
import {
  ALL_PERMISSIONS,
  DEFAULT_EVERYONE_PERMISSIONS,
  Permission,
  hasPermission,
  permissionBits,
  permissionNames,
} from './permissions.js';

const shown = ROLE_PERMISSION_GROUPS.flatMap((g) => g.permissions);

describe('ROLE_PERMISSION_GROUPS (S-SET-02 › Nhóm quyền)', () => {
  it('lists the groups in screen order', () => {
    expect(ROLE_PERMISSION_GROUPS.map((g) => g.id)).toEqual([
      'general',
      'members',
      'messages',
      'voice',
      'study',
    ]);
  });

  it('starts with the rows of QUYỀN CHUNG in spec order', () => {
    expect(ROLE_PERMISSION_GROUPS[0]!.permissions).toEqual([
      'ADMINISTRATOR',
      'MANAGE_SERVER',
      'MANAGE_CHANNELS',
      'MANAGE_ROLES',
      'CREATE_INVITE',
    ]);
  });

  it('hides exactly the bits without an MVP screen (8.5.1 v1.7)', () => {
    expect(permissionNames(HIDDEN_ROLE_PERMISSIONS)).toEqual([
      'VIEW_AUDIT_LOG',
      'DEAFEN_MEMBERS',
      'CHANGE_NICKNAME',
      'MANAGE_NICKNAMES',
      'MANAGE_EVENTS',
    ]);
  });

  it('shows every other defined bit exactly once', () => {
    expect(new Set(shown).size).toBe(shown.length);
    expect(permissionBits(...shown) | HIDDEN_ROLE_PERMISSIONS).toBe(
      ALL_PERMISSIONS,
    );
    expect(permissionBits(...shown) & HIDDEN_ROLE_PERMISSIONS).toBe(0n);
  });
});

describe('keepHiddenPermissions (REQ-ROLE-02 v1.7)', () => {
  it('takes the shown bits from the edit and the hidden ones from the saved role', () => {
    const saved = Permission.MANAGE_EVENTS | Permission.SEND_MESSAGES;
    const edited = Permission.CONNECT; // a client that dropped the hidden bit
    expect(keepHiddenPermissions(saved, edited)).toBe(
      Permission.MANAGE_EVENTS | Permission.CONNECT,
    );
  });

  it('never lets an edit turn a hidden bit on', () => {
    expect(keepHiddenPermissions(0n, Permission.VIEW_AUDIT_LOG)).toBe(0n);
  });
});

describe('newRolePermissions (REQ-ROLE-01, CR-34)', () => {
  it('starts with the everyday bits of @everyone that a screen shows', () => {
    expect(
      newRolePermissions(DEFAULT_EVERYONE_PERMISSIONS, ALL_PERMISSIONS),
    ).toBe(DEFAULT_EVERYONE_PERMISSIONS & ~HIDDEN_ROLE_PERMISSIONS);
  });

  it('never starts with a management bit, one @everyone lost, or one the creator lacks', () => {
    const everyone =
      (DEFAULT_EVERYONE_PERMISSIONS & ~Permission.SEND_MESSAGES) |
      Permission.MENTION_EVERYONE |
      Permission.MANAGE_ROLES;
    const bits = newRolePermissions(
      everyone,
      ALL_PERMISSIONS & ~Permission.VIDEO,
    );
    for (const off of [
      Permission.SEND_MESSAGES,
      Permission.MENTION_EVERYONE,
      Permission.MANAGE_ROLES,
      Permission.VIDEO,
    ])
      expect(hasPermission(bits, off)).toBe(false);
    expect(hasPermission(bits, Permission.VIEW_CHANNEL)).toBe(true);
  });
});
