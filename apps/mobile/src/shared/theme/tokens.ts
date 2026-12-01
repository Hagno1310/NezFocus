// Values copied from DESIGN.md front matter; change DESIGN.md first, then this file.

export const lightColors = {
  bg: '#F6F8FE',
  'surface-1': '#FFFFFF',
  'surface-2': '#EEF2FB',
  'surface-3': '#DCE4F6',
  'text-primary': '#1B2140',
  'text-secondary': '#4B5578',
  'text-tertiary': '#5F6889',
  primary: '#3A64CC',
  'on-primary': '#FFFFFF',
  'primary-inverse': '#6EA6FB',
  border: '#C2CDE8',
  'border-input': '#7C88AE',
  'phase-focus': '#3A64CC',
  'phase-focus-room': '#E6EDFD',
  'phase-short': '#8F5A00',
  'phase-short-room': '#FBF0DA',
  'phase-long': '#A4432A',
  'phase-long-room': '#FBE6DE',
  success: '#1E7A4F',
  warning: '#8A5A00',
  danger: '#C2283A',
  'brand-primary': '#547FE4',
  'brand-navy': '#2B3257',
  'overlay-pressed': '#00000014',
  scrim: '#F6F8FE99',
  shadow: '#2B325724',
  // S-HOME-10 default background (DESIGN.md, 25/11/2026)
  'profile-bg-1': '#DCE6FB',
  'profile-bg-2': '#E1E0F7',
  'profile-bg-3': '#D6E9EE',
  'profile-bg-4': '#E7E1F0',
  'profile-bg-5': '#DDE3EE',
  'profile-bg-6': '#D5E6F2',
};

export type ColorToken = keyof typeof lightColors;
export type Colors = Record<ColorToken, string>;

export const darkColors: Colors = {
  bg: '#11162A',
  'surface-1': '#171D35',
  'surface-2': '#1E2542',
  'surface-3': '#262F52',
  'text-primary': '#E6EAF6',
  'text-secondary': '#A4AECB',
  'text-tertiary': '#8590B2',
  primary: '#6EA6FB',
  'on-primary': '#0E1430',
  'primary-inverse': '#3A64CC',
  border: '#2F3961',
  'border-input': '#646F98',
  'phase-focus': '#6EA6FB',
  'phase-focus-room': '#0F1A36',
  'phase-short': '#F2B45C',
  'phase-short-room': '#211B10',
  'phase-long': '#F08A6C',
  'phase-long-room': '#26150F',
  success: '#4CC38A',
  warning: '#F59A3C',
  danger: '#FF7A7A',
  'brand-primary': '#547FE4',
  'brand-navy': '#2B3257',
  'overlay-pressed': '#00000029',
  scrim: '#11162A99',
  shadow: '#2B325766',
  'profile-bg-1': '#24345E',
  'profile-bg-2': '#2A2F5C',
  'profile-bg-3': '#1F3A4F',
  'profile-bg-4': '#33304F',
  'profile-bg-5': '#2C3A55',
  'profile-bg-6': '#1E3348',
};

// Android family names registered by the expo-font plugin in app.config.ts.
export const fontFamily = {
  text: 'Be Vietnam Pro',
  numeric: 'Unbounded',
  mono: 'JetBrains Mono',
} as const;

type Weight = '400' | '500' | '600' | '700' | '800';
type TypeStyle = {
  fontFamily: string;
  fontWeight: Weight;
  fontSize: number;
  lineHeight: number;
  fontVariant?: 'tabular-nums'[];
};

const text = (fontWeight: Weight, fontSize: number, lineHeight: number) =>
  ({
    fontFamily: fontFamily.text,
    fontWeight,
    fontSize,
    lineHeight,
  }) satisfies TypeStyle;
// DESIGN.md › Typography: Unbounded digits are proportional unless tnum is on.
const numeric = (fontWeight: Weight, fontSize: number, lineHeight: number) =>
  ({
    fontFamily: fontFamily.numeric,
    fontWeight,
    fontSize,
    lineHeight,
    fontVariant: ['tabular-nums'],
  }) satisfies TypeStyle;

export const typography = {
  display: text('800', 34, 44),
  'title-1': text('700', 26, 36),
  'title-2': text('600', 20, 28),
  headline: text('600', 17, 24),
  body: text('400', 16, 24),
  'body-sm': text('400', 14, 20),
  label: text('500', 13, 20),
  tab: text('500', 11, 14),
  timer: numeric('500', 60, 69),
  'timer-long': numeric('500', 48, 56),
  stat: numeric('600', 32, 40),
  'numeric-inline': numeric('500', 13, 20),
  mono: {
    fontFamily: fontFamily.mono,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 22,
  } satisfies TypeStyle,
};

export type TypeVariant = keyof typeof typography;

// C-24 "`stat` nhỏ": board `C-15 · … · FormMessage` › CodeInput draws Unbounded 600 at 26.
export const codeDigit = numeric('600', 26, 32);

export const radius = {
  badge: 4,
  input: 8,
  button: 12,
  server: 16,
  sheet: 24,
  full: 9999,
};

export const space = {
  1: 4,
  2: 8,
  3: 16,
  4: 24,
  5: 32,
  6: 48,
  7: 64,
};

export const motion = {
  micro: 120,
  short: 200,
  medium: 320,
  long: 1200,
};

// DESIGN.md › Motion › snap: a dragged tile let go goes on with the hand's speed, no bounce.
export const snapSpring = { damping: 30, stiffness: 220, mass: 1 };

// Fixed component sizes from DESIGN.md › Components / Layout and docs/design/screens/00-components.md.
export const size = {
  touch: 48,
  buttonL: 48,
  buttonM: 44,
  buttonS: 40,
  field: 48,
  header: 56,
  tabBar: 56,
  banner: 40,
  segment: 36,
  // Gap between the segment track and the selected pill.
  segmentInset: 2,
  tri: { width: 40, height: 32 },
  switch: { width: 48, height: 28, knob: 22, inset: 3 },
  actionRow: 56,
  // C-10 ReactionChip (32, emoji 16, sides 10); S-HOME-04 quick reactions (44, emoji 22);
  // C-25 EmojiPicker cell (44, emoji 24); C-11 context strip and its ✕ (36).
  reaction: {
    chip: 32,
    chipEmoji: 16,
    chipSide: 10,
    quick: 44,
    quickEmoji: 22,
  },
  emojiCell: 44,
  emojiGlyph: 24,
  composerContext: 36,
  // C-29 AttachmentTray: 64 tiles, ✕ drawn 20 (chốt 26/11/2026), ✓ 24, progress ring 28.
  attachTile: 64,
  attachClose: 20,
  attachMark: 24,
  attachRing: 28,
  attachRingStroke: 3,
  attachInset: 2, // the ✕ 2 from the tile corner; icon and "Bị chặn" 2 apart (frame)
  // S-HOME-03 `pins`: a pinned row's padding [12, 16] (frame).
  pinRowPad: 12,
  // C-10 images: one keeps its ratio within 240 × 320; several are a 2-column grid of
  // 100 × 75 cells, 4 apart (frame `attachments`, chốt 26/11/2026).
  image: { maxWidth: 240, maxHeight: 320, cellWidth: 100, cellHeight: 75 },
  groupTitle: 28,
  settingsRow: 56,
  dialogMax: 320,
  handle: { width: 36, height: 4 },
  checkbox: 22,
  codeCell: { width: 48, height: 56, largeHeight: 72 },
  badge: 16,
  badgeDot: 8,
  // hero: the 32 icon above a S-MOD-03 sheet title (spec 10 › S-MOD-03 Bố cục).
  // xxl: the `hash` in the 56 circle of the channel start block (S-HOME-01 `empty`).
  // xxs: the mic / camera mark in the 16 badge of a C-07 ring seat.
  // status: the `circle-check` 48 heading a confirmation (spec 10 S-MOD-02 `sent`).
  icon: {
    xxs: 12,
    xs: 14,
    sm: 16,
    base: 18,
    md: 20,
    lg: 22,
    xl: 24,
    xxl: 28,
    hero: 32,
    status: 48,
  },
  focusRing: 2,
  hairline: 1,
  // Emphasis border: focused / error fields, checkbox frame (C-02, C-23, C-24).
  strokeThick: 2,
  // Boards (TextField help, PasswordRules, Segment/item): icon–text gap 6 in small rows.
  iconGap: 6,
  // C-13 Avatar sizes; DESIGN.md › Presence: dot 10 on every avatar size, cut 2.
  avatar: [20, 24, 28, 32, 40, 48, 56, 96] as const, // 48: S-DM-05 card (chốt 20/11/2026); 28: ChannelHeader · dm (chốt 25/11/2026)
  presence: { dot: 10, cut: 2 },
  profileBand: 128, // C-41 banner: room for ⋯ at its top right; the 96 avatar sits across its bottom edge
  avatarStackOverlap: -6,
  // DESIGN.md › Mascot: empty state 96–120; board EmptyState draws 112.
  mascotEmpty: 112,
  // C-14 `compact` (chốt 20/11/2026): S-DM-01 / S-DM-04 `empty`, S-HOME-02 `no-server`, S-STUDY-01 `never-studied`.
  mascotEmptyCompact: 96,
  // DESIGN.md › Mascot: sleepy / happy 68 inside the break ring (board C-06); 120 on the session summary.
  mascotRing: 68,
  mascotSummary: 120,
  // DESIGN.md › Mascot: Welcome / onboarding 160–200; spec 01 S-AUTH-01 sits it inside the 280 ring.
  mascotWelcome: 160,
  // Spec 01 › Bố cục dọc: the anchor icon of a screen without inputs (S-AUTH-00).
  anchorIcon: 56,
  // C-07 `video`: the name strip (board PT/video); the self tile of the room preview (CR-22 #4);
  // the tile of S-ROOM-01 `camera-self-preview`.
  videoTileBar: 32,
  // S-CALL-01 Đổi camera: the disc on my camera tile (chốt 01/12/2026).
  tileButton: 32,
  videoTileSelf: 96,
  videoTilePreview: 240,
  // C-17 RoomControl discs; C-08 MiniPlayer height.
  control: 56,
  controlMain: 64,
  miniPlayer: 64,
  // Board Tab item › Tab icon wrap (24): badge and dot positions.
  tabBadge: { left: 14, top: -4 },
  tabDot: { left: 19, top: -1 },
};

// Slop that grows a visible height to the 48 touch target (00-components › Vùng chạm).
// Boards dim a disabled control to 40% (C-20 TriState, C-34 Switch).
export const disabledOpacity = 0.4;
// DESIGN.md › Components: an `away` participant (lost connection) at 45%.
export const awayOpacity = 0.45;

export const touchSlop = (visible: number) =>
  Math.max(0, (size.touch - visible) / 2);

// DESIGN.md › Typography › Cỡ chữ 200%. `large`: system scale at which layouts switch.
export const fontScale = {
  heading: 1.6,
  narrowLabel: 1.3,
  large: 2,
};

// DESIGN.md › Elevation: only sheets and dialogs cast a shadow, in the light theme. Dark has a
// 1 `border` edge instead: a shadow there reads as a glow (chốt 01/12/2026).
export const sheetShadow = (colors: Colors) =>
  colors === darkColors
    ? { borderWidth: 1, borderColor: colors.border }
    : { boxShadow: `0px -4px 24px ${colors.shadow}` };
