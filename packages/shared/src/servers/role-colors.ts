// REQ-ROLE-01 (v1.17, CR-34): the colours a role may have, as 0xRRGGBB; 0 = none. Each has at
// least 3:1 on both themes' backgrounds (DESIGN.md › Màu vai trò).
export const ROLE_COLORS = [
  0x4a7de8, 0x8e6bef, 0xd9539a, 0xe0564a, 0xcf6f1e, 0xa98312, 0x2f9a5f,
  0x1f93a3,
] as const;

// "#4a7de8", or null for a role without a colour.
export const roleColorHex = (color: number | undefined) =>
  color ? `#${color.toString(16).padStart(6, '0')}` : null;
